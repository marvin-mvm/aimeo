import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { MessageCircle, Settings, Shield, BarChart3, Loader2 } from 'lucide-react';
import { useChatbotSettings } from '@/hooks/useChatbotSettings';
import { useState } from 'react';

interface ChatbotSettingsCardProps {
  profileId: string | null;
}

export const ChatbotSettingsCard = ({ profileId }: ChatbotSettingsCardProps) => {
  const { settings, usage, loading, updating, updateSettings, refreshUsage } = useChatbotSettings(profileId);
  const [rateLimitInput, setRateLimitInput] = useState('');
  const [thresholdInput, setThresholdInput] = useState('');

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Personal Chatbot Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (!settings) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Personal Chatbot Settings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Unable to load chatbot settings.</p>
        </CardContent>
      </Card>
    );
  }

  const handleRateLimitUpdate = async () => {
    const newLimit = parseInt(rateLimitInput);
    if (newLimit >= 1 && newLimit <= 100) {
      const success = await updateSettings({ rate_limit_per_hour: newLimit });
      if (success) {
        setRateLimitInput('');
      }
    }
  };

  const handleThresholdUpdate = async () => {
    const newThreshold = parseInt(thresholdInput);
    if (newThreshold >= 0 && newThreshold <= 50) {
      const success = await updateSettings({ credit_protection_threshold: newThreshold });
      if (success) {
        setThresholdInput('');
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Personal Chatbot Settings
        </CardTitle>
        <CardDescription>
          Configure your personal AI chatbot for public visitors
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <h4 className="font-medium">Basic Settings</h4>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Enable Public Chatbot</Label>
              <p className="text-sm text-muted-foreground">
                Allow visitors to chat with your AI persona
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(enabled) => updateSettings({ enabled })}
              disabled={updating}
            />
          </div>

          <div className="space-y-2">
            <Label>Rate Limit (requests per hour)</Label>
            <p className="text-sm text-muted-foreground">
              Current limit: {settings.rate_limit_per_hour} requests/hour
            </p>
            <div className="flex gap-2">
              <Input
                type="number"
                min="1"
                max="100"
                placeholder="New limit (1-100)"
                value={rateLimitInput}
                onChange={(e) => setRateLimitInput(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleRateLimitUpdate}
                disabled={updating || !rateLimitInput || parseInt(rateLimitInput) < 1 || parseInt(rateLimitInput) > 100}
                size="sm"
              >
                Update
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        {/* Credit Protection */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <h4 className="font-medium">Credit Protection</h4>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label>Enable Credit Protection</Label>
              <p className="text-sm text-muted-foreground">
                Pause chatbot when credits are low
              </p>
            </div>
            <Switch
              checked={settings.credit_protection_enabled}
              onCheckedChange={(credit_protection_enabled) => 
                updateSettings({ credit_protection_enabled })
              }
              disabled={updating}
            />
          </div>

          {settings.credit_protection_enabled && (
            <div className="space-y-2">
              <Label>Protection Threshold</Label>
              <p className="text-sm text-muted-foreground">
                Current threshold: {settings.credit_protection_threshold} credits
              </p>
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="0"
                  max="50"
                  placeholder="New threshold (0-50)"
                  value={thresholdInput}
                  onChange={(e) => setThresholdInput(e.target.value)}
                  className="flex-1"
                />
                <Button
                  onClick={handleThresholdUpdate}
                  disabled={updating || !thresholdInput || parseInt(thresholdInput) < 0 || parseInt(thresholdInput) > 50}
                  size="sm"
                >
                  Update
                </Button>
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Usage Analytics */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <h4 className="font-medium">Usage Analytics</h4>
            <Button
              variant="outline"
              size="sm"
              onClick={refreshUsage}
              className="ml-auto"
            >
              Refresh
            </Button>
          </div>
          
          {usage ? (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm font-medium">Total Requests</p>
                <Badge variant="secondary">{usage.total_requests}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Today</p>
                <Badge variant="secondary">{usage.requests_today}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Daily Average</p>
                <Badge variant="secondary">{usage.avg_requests_per_day}</Badge>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Rate Limited</p>
                <Badge variant={usage.rate_limited_requests > 0 ? "destructive" : "secondary"}>
                  {usage.rate_limited_requests}
                </Badge>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Loading usage statistics...</p>
          )}
        </div>

        {updating && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Updating settings...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
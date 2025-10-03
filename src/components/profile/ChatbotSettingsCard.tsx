import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MessageCircle, Settings, Loader2 } from 'lucide-react';
import { useChatbotSettings } from '@/hooks/useChatbotSettings';
import { useState } from 'react';

interface ChatbotSettingsCardProps {
  profileId: string | null;
}

export const ChatbotSettingsCard = ({ profileId }: ChatbotSettingsCardProps) => {
  const { settings, loading, updating, updateSettings } = useChatbotSettings(profileId);
  const [rateLimitInput, setRateLimitInput] = useState('');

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

  if (!settings && !loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Personal Chatbot Settings
          </CardTitle>
          <CardDescription>
            Complete your profile to enable chatbot settings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Your chatbot settings will be available once you complete your profile information in the Profile section.
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleRateLimitUpdate = async () => {
    const newLimit = parseInt(rateLimitInput);
    if (newLimit >= 1 && newLimit <= 1000) {
      const success = await updateSettings({ rate_limit_per_hour: newLimit });
      if (success) {
        setRateLimitInput('');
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
                max="1000"
                placeholder="New limit (1-1000)"
                value={rateLimitInput}
                onChange={(e) => setRateLimitInput(e.target.value)}
                className="flex-1"
              />
              <Button
                onClick={handleRateLimitUpdate}
                disabled={updating || !rateLimitInput || parseInt(rateLimitInput) < 1 || parseInt(rateLimitInput) > 1000}
                size="sm"
              >
                Update
              </Button>
            </div>
          </div>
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
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Flag, Loader2 } from "lucide-react";
import { useFeatureFlags } from "@/hooks/useFeatureFlags";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const FeatureFlagSettings = () => {
  const { flags, loading, toggleFlag, reload } = useFeatureFlags();
  const { toast } = useToast();
  const [limits, setLimits] = useState<{ [key: string]: string }>({});

  const handleToggle = async (flagId: string, currentState: boolean) => {
    const success = await toggleFlag(flagId, !currentState);
    
    if (success) {
      toast({
        title: "Feature flag updated",
        description: `Feature ${!currentState ? 'enabled' : 'disabled'} successfully.`,
      });
    } else {
      toast({
        title: "Error",
        description: "Failed to update feature flag.",
        variant: "destructive"
      });
    }
  };

  const handleLimitUpdate = async (flagKey: string) => {
    const value = limits[flagKey];
    if (!value || isNaN(Number(value))) {
      toast({
        title: "Error",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase
        .from('feature_flags')
        .update({ 
          description: value + ' generations per month (0 = unlimited)',
          updated_at: new Date().toISOString()
        })
        .eq('flag_key', flagKey);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Limit updated successfully",
      });
      
      reload();
    } catch (error) {
      console.error('Error updating limit:', error);
      toast({
        title: "Error",
        description: "Failed to update limit",
        variant: "destructive",
      });
    }
  };

  const isLimitFlag = (flagKey: string) => {
    return flagKey === 'image_generation_free_limit' || flagKey === 'image_generation_starter_limit';
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Flag className="h-5 w-5" />
            Feature Flags
          </CardTitle>
          <CardDescription>Loading feature flags...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center p-8">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flag className="h-5 w-5" />
          Feature Flags
        </CardTitle>
        <CardDescription>
          Toggle features on/off for all users. Changes take effect immediately.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {flags.map((flag) => (
          <div key={flag.id} className="flex flex-col gap-3 p-4 border rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium">{flag.flag_name}</p>
                  <Badge variant={flag.is_enabled ? "default" : "secondary"}>
                    {flag.is_enabled ? "Enabled" : "Disabled"}
                  </Badge>
                </div>
                {flag.description && (
                  <p className="text-sm text-muted-foreground">{flag.description}</p>
                )}
                <p className="text-xs text-muted-foreground">Key: {flag.flag_key}</p>
              </div>
              <Switch
                checked={flag.is_enabled}
                onCheckedChange={() => handleToggle(flag.id, flag.is_enabled)}
              />
            </div>
            
            {isLimitFlag(flag.flag_key) && (
              <div className="flex gap-2 items-end pt-2 border-t">
                <div className="flex-1">
                  <Label htmlFor={`limit-${flag.flag_key}`} className="text-xs">
                    Monthly Limit (0 = unlimited)
                  </Label>
                  <Input
                    id={`limit-${flag.flag_key}`}
                    type="number"
                    min="0"
                    placeholder="Enter limit (e.g., 10)"
                    value={limits[flag.flag_key] || ''}
                    onChange={(e) => setLimits({ ...limits, [flag.flag_key]: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <Button 
                  size="sm" 
                  onClick={() => handleLimitUpdate(flag.flag_key)}
                  disabled={!limits[flag.flag_key]}
                >
                  Update
                </Button>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

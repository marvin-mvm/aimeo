import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useToast } from "@/hooks/use-toast";
import { PublicProfileConfirmDialog } from "./PublicProfileConfirmDialog";

export const ProfilePrivacySettings = () => {
  const { user } = useUserProfile();
  const { toast } = useToast();
  const [isPublic, setIsPublic] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [pendingPublicState, setPendingPublicState] = useState(false);

  useEffect(() => {
    const loadPrivacySettings = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('is_public')
          .eq('user_id', user.id)
          .single();

        if (error) throw error;
        
        setIsPublic(data?.is_public ?? false);
      } catch (error) {
        console.error('Error loading privacy settings:', error);
        toast({
          title: "Error",
          description: "Failed to load privacy settings",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadPrivacySettings();
  }, [user, toast]);

  const handleToggle = async (checked: boolean) => {
    if (!user || saving) return;

    // If trying to make profile public, show confirmation dialog
    if (checked && !isPublic) {
      setPendingPublicState(true);
      setShowConfirmDialog(true);
      return;
    }

    // If making private, proceed directly
    await updatePrivacySetting(checked);
  };

  const updatePrivacySetting = async (checked: boolean) => {
    setSaving(true);
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_public: checked })
        .eq('user_id', user.id);

      if (error) throw error;

      setIsPublic(checked);
      toast({
        title: "Success",
        description: checked 
          ? "Your profile is now public" 
          : "Your profile is now private",
      });
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      toast({
        title: "Error",
        description: "Failed to update privacy settings",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmPublic = async () => {
    setShowConfirmDialog(false);
    await updatePrivacySetting(pendingPublicState);
  };

  const handleCancelPublic = () => {
    setShowConfirmDialog(false);
    setPendingPublicState(false);
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-[hsl(var(--tt-accent))]" />
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <PublicProfileConfirmDialog
        open={showConfirmDialog}
        onOpenChange={handleCancelPublic}
        onConfirm={handleConfirmPublic}
      />
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-[hsl(var(--tt-primary-dark))]">
            {isPublic ? (
              <Eye className="h-5 w-5 text-[hsl(var(--tt-accent))]" />
            ) : (
              <EyeOff className="h-5 w-5 text-[hsl(var(--tt-accent))]" />
            )}
            Profile Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label htmlFor="profile-public" className="text-base font-medium">
                Make Profile Public
              </Label>
              <p className="text-sm text-[hsl(var(--tt-muted-text))]">
                Control who can view your profile and data
              </p>
            </div>
            <Switch
              id="profile-public"
              checked={isPublic}
              onCheckedChange={handleToggle}
              disabled={saving}
            />
          </div>

          <div className="rounded-lg bg-[hsl(var(--tt-background-subtle))] p-4 border border-[hsl(var(--tt-border))]">
            <p className="text-sm text-[hsl(var(--tt-foreground))] leading-relaxed">
              When <span className="font-semibold">ON</span>, your information will be included in all publicly facing pages and API access. 
              When <span className="font-semibold">OFF</span>, your account will be private, and nobody can view your data or access your personal AI Chatbot except for you.
            </p>
            <p className="text-xs text-[hsl(var(--tt-muted-text))] mt-2">
              This setting is independent of your account type or activity. All accounts default to private on signup.
            </p>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

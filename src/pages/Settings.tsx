import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCredits } from "@/hooks/useCredits";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { TabType } from "@/components/TabNavigation";
import { MenuVisibilitySettings } from "@/components/settings/MenuVisibilitySettings";
import { FeatureFlagSettings } from "@/components/settings/FeatureFlagSettings";
import { ProfilePrivacySettings } from "@/components/settings/ProfilePrivacySettings";
import { LandingFooter } from "@/components/landing/LandingFooter";

const Settings = () => {
  const navigate = useNavigate();
  const { credits, loading } = useCredits();
  const { user, userProfile } = useUserProfile();
  const { isAdmin, adminEmail } = useIsAdmin();
  const { toast } = useToast();
  
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  
  const handleCreateProfileClick = () => {
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === 'search') {
      navigate('/ai-search');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "Passwords don't match",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    setChangingPassword(true);
    
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Password updated successfully",
      });
      setNewPassword("");
      setConfirmPassword("");
    }
    
    setChangingPassword(false);
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--tt-background))]">
      <Header
        user={user}
        userProfile={userProfile}
        activeTab="profile"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-3xl font-bold text-[hsl(var(--tt-primary-dark))]">
              Settings
            </h1>
            <p className="text-[hsl(var(--tt-muted-text))] mt-1">Manage your account preferences</p>
          </div>

          {/* Settings Grid */}
          <div className="grid gap-6">
            {/* Feature Flags - Admin Only */}
            {isAdmin && <FeatureFlagSettings />}

            {/* Profile Privacy Settings */}
            <ProfilePrivacySettings />

            {/* Menu Visibility Settings */}
            <MenuVisibilitySettings />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[hsl(var(--tt-primary-dark))]">
                  <Shield className="h-5 w-5 text-[hsl(var(--tt-accent))]" />
                  Privacy & Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[hsl(var(--tt-primary-dark))]">Account Email</p>
                  <p className="text-sm text-[hsl(var(--tt-muted-text))]">
                    {user?.email}
                  </p>
                </div>

                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New Password</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={changingPassword || !newPassword || !confirmPassword}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <LandingFooter />
    </div>
  );
};

export default Settings;
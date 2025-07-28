import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCredits } from "@/hooks/useCredits";
import { useUserProfile } from "@/hooks/useUserProfile";
import Header from "@/components/Header";
import { TabType } from "@/components/TabNavigation";
import { MenuVisibilitySettings } from "@/components/settings/MenuVisibilitySettings";

const Settings = () => {
  const navigate = useNavigate();
  const { credits, loading } = useCredits();
  const { user, userProfile } = useUserProfile();
  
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
            {/* Menu Visibility Settings */}
            <MenuVisibilitySettings />
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-[hsl(var(--tt-primary-dark))]">
                  <Shield className="h-5 w-5 text-[hsl(var(--tt-accent))]" />
                  Privacy & Security
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-[hsl(var(--tt-primary-dark))]">Account Security</p>
                  <p className="text-sm text-[hsl(var(--tt-muted-text))]">
                    Manage your password and security settings
                  </p>
                  <Button variant="outline" size="sm">
                    Security Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
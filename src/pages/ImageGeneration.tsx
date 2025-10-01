import { Card } from "@/components/ui/card";
import Header from "@/components/Header";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useCredits } from "@/hooks/useCredits";
import { useNavigate } from "react-router-dom";
import { TabType } from "@/components/TabNavigation";
import { ImageGenerator } from "@/components/image/ImageGenerator";
import { useFeatureFlags } from "@/hooks/useFeatureFlags";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info, Sparkles } from "lucide-react";

const ImageGeneration = () => {
  const navigate = useNavigate();
  const { user, userProfile } = useUserProfile();
  const { credits } = useCredits();
  const { isEnabled } = useFeatureFlags();

  const featureEnabled = isEnabled('image_generation_enabled');
  const promoMode = isEnabled('image_generation_unlimited_promo');
  const tierFeatureEnabled = isEnabled(
    credits?.tier === 'free' ? 'image_generation_free_enabled' : 'image_generation_starter_enabled'
  );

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

  if (!user) {
    return (
      <div className="min-h-screen bg-[hsl(var(--tt-background))]">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="profile"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <div className="container mx-auto p-6">
          <Card className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Sign In Required</h2>
            <p className="text-muted-foreground mb-4">
              Please sign in to access the image generation feature
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (!featureEnabled || !tierFeatureEnabled) {
    return (
      <div className="min-h-screen bg-[hsl(var(--tt-background))]">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="profile"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <div className="container mx-auto p-6">
          <Card className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Feature Unavailable</h2>
            <p className="text-muted-foreground">
              {!featureEnabled 
                ? "Image generation is currently disabled" 
                : "Feature not available in your tier"}
            </p>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--tt-background))]">
      <Header
        user={user}
        userProfile={userProfile}
        activeTab="profile"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <div className="container mx-auto p-6 max-w-4xl">
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-[hsl(var(--tt-primary-dark))] flex items-center gap-2">
              <Sparkles className="h-8 w-8" />
              AI Image Generator
            </h1>
            <p className="text-[hsl(var(--tt-muted-text))] mt-1">
              Generate beautiful images using AI-powered technology
            </p>
          </div>

          {promoMode && (
            <Alert className="bg-green-50 border-green-200">
              <Info className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 font-medium">
                🎉 Special Promo: Unlimited image generation for all users this weekend!
              </AlertDescription>
            </Alert>
          )}

          <ImageGenerator userTier={credits?.tier || 'free'} />
        </div>
      </div>
    </div>
  );
};

export default ImageGeneration;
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
      <div className="min-h-screen bg-slate-950">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="profile"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <div className="container mx-auto p-6">
          <Card className="p-8 text-center bg-slate-900/50 border-slate-700/50">
            <h2 className="text-2xl font-bold mb-4 text-white">Sign In Required</h2>
            <p className="text-slate-300 mb-4">
              Please sign in to access the image generation feature
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (!featureEnabled || !tierFeatureEnabled) {
    return (
      <div className="min-h-screen bg-slate-950">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="profile"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <div className="container mx-auto p-6">
          <Card className="p-8 text-center bg-slate-900/50 border-slate-700/50">
            <h2 className="text-2xl font-bold mb-4 text-white">Feature Unavailable</h2>
            <p className="text-slate-300">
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
    <div className="min-h-screen bg-slate-950 relative overflow-hidden">
      {/* Background decoration matching October1 */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-20 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl"></div>
      </div>

      <Header
        user={user}
        userProfile={userProfile}
        activeTab="profile"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <div className="container mx-auto p-6 max-w-4xl relative z-10">
        <div className="space-y-6">
          <div className="text-center space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                AI Image Generator
              </span>
            </h1>
          </div>

          {promoMode && (
            <Alert className="bg-white/95 border-indigo-500/30 backdrop-blur-sm shadow-lg">
              <Info className="h-4 w-4 text-indigo-600" />
              <AlertDescription className="text-slate-900 font-medium">
                🎉 Special Promo: Unlimited image generation for all users until October 5, 2025!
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
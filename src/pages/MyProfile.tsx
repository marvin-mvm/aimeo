
import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { AISummary } from "@/components/profile/AISummary";
import { AimeoMarkdown } from "@/components/profile/AimeoMarkdown";
import { ProfileShowcaseCard } from "@/components/profile/ProfileShowcaseCard";
import { ChatbotCreditIndicator } from "@/components/profile/ChatbotCreditIndicator";
import { October3PromoSection } from "@/components/october/October3PromoSection";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EyeOff, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { LandingFooter } from "@/components/landing/LandingFooter";

import { ProfileStats } from "@/components/profile/dashboard/ProfileStats";
import Header from "@/components/Header";
import { TabType } from "@/components/TabNavigation";

import { useProfileData } from "@/hooks/useProfileData";
import { useProfileCompletion } from "@/hooks/useProfileCompletion";
import { useAutoLinkCreation } from "@/hooks/useAutoLinkCreation";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useChatbotCreditNotifications } from "@/hooks/useChatbotCreditNotifications";
import { useTierSync } from "@/hooks/useTierSync";
import { useCredits } from "@/hooks/useCredits";
import { TierSyncIndicator } from "@/components/ui/tier-sync-indicator";

const MyProfile = () => {
  const navigate = useNavigate();
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);
  const [hasProfileChanges, setHasProfileChanges] = useState(false);
  
  // Use existing profile data hook
  const { 
    profile, 
    setProfile, 
    generatingAI,
    generateAISummary,
    saveProfile
  } = useProfileData();

  // Use profile completion hook
  const profileCompletion = useProfileCompletion();
  const { isNewUser, percentage } = profileCompletion;

  // Get user profile for header
  const { user, userProfile } = useUserProfile();
  
  // Enable chatbot credit notifications
  useChatbotCreditNotifications();
  
  // Automatic tier sync and credit refresh on profile page navigation
  const { syncTier, syncing } = useTierSync();
  const { refreshCredits } = useCredits();
  
  // Sync tier and refresh credits when user navigates to profile
  useEffect(() => {
    console.log('MyProfile: Syncing tier and refreshing credits on mount');
    syncTier('profile_page_mount').catch(err => console.error('Failed to sync tier:', err));
    refreshCredits().catch(err => console.error('Failed to refresh credits:', err));
  }, []); // Only run on mount

  const handleCreateProfileClick = () => {
    // Already on the profile page
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === 'search') {
      navigate('/ai-search');
    }
  };

  const handleProfileUpdate = useCallback((updates: Partial<typeof profile>) => {
    console.log('MyProfile: handleProfileUpdate called with:', updates);
    setProfile(prev => ({ ...prev, ...updates }));
    setHasProfileChanges(true);
  }, [setProfile]);

  // Auto-save effect - triggers when profile changes and has ID
  useEffect(() => {
    if (hasProfileChanges && (profile as any).id) {
      const timer = setTimeout(async () => {
        try {
          console.log('MyProfile: Auto-saving profile to database');
          await saveProfile();
          console.log('MyProfile: Profile auto-saved successfully');
          setHasProfileChanges(false);
        } catch (error) {
          console.error('MyProfile: Failed to auto-save profile:', error);
        }
      }, 1000); // Debounce auto-save by 1 second

      return () => clearTimeout(timer);
    }
  }, [profile, hasProfileChanges, saveProfile]);

  const handleGenerateAI = async () => {
    await generateAISummary();
  };

  const isProfileSaved = !!(profile as any).id;
  const profileId = (profile as any).id;

  // Auto-create source link from AI-ME flow
  const handleLinkCreated = useCallback((link: any) => {
    // Add the link to the profile state so it shows up immediately
    setProfile(prev => ({
      ...prev,
      links: [...(prev.links || []), link]
    }));
  }, [setProfile]);

  useAutoLinkCreation({ 
    profileId, 
    isProfileSaved, 
    onLinkCreated: handleLinkCreated 
  });

  const mockStats = {
    totalProducts: (profile as any).products?.length || 0,
    totalOffers: (profile as any).offers?.length || 0,
    totalAsks: (profile as any).asks?.length || 0,
    totalProjects: (profile as any).projects?.length || 0
  };

  const handleToggleProfileCompletion = () => {
    setShowProfileCompletion(!showProfileCompletion);
  };

  const handleSectionClick = (section: string) => {
    setShowProfileCompletion(false); // Close completion when navigating to section
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--tt-background))]">
      <TierSyncIndicator syncing={syncing} />
      <Header
        user={user}
        userProfile={userProfile}
        activeTab="profile"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <October3PromoSection 
        buttonText="Generate Now"
        buttonLink="/image-generator"
      />
      <div className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Private Account Alert Banner */}
          {profile.is_public === false && (
            <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
              <EyeOff className="h-5 w-5 text-amber-600 dark:text-amber-500" />
              <AlertDescription className="ml-2 text-amber-900 dark:text-amber-100">
                Your account is private. You can set it to public anytime from the{" "}
                <Link to="/settings" className="font-semibold underline hover:text-amber-700 dark:hover:text-amber-300">
                  Settings page
                </Link>
                .
              </AlertDescription>
            </Alert>
          )}

          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-[hsl(var(--tt-primary-dark))] tracking-tight">
                My Dashboard
              </h1>
              <p className="text-[hsl(var(--tt-muted-text))] mt-1">Manage your professional persona and offerings</p>
            </div>
          </div>

        {/* Stats Cards */}
        <ProfileStats 
          mockStats={mockStats}
          percentage={percentage}
          showProfileCompletion={showProfileCompletion}
          onToggleProfileCompletion={handleToggleProfileCompletion}
          profile={profile}
          onUpdate={handleProfileUpdate}
          isProfileSaved={isProfileSaved}
          profileId={profileId}
        />


        {/* Profile Showcase Section */}
        <div className="flex flex-col xl:grid xl:grid-cols-3 gap-2 xl:gap-6">
          {/* Professional Profile Component */}
          <div className="w-full">
            <AISummary 
              profile={profile}
              onUpdate={handleProfileUpdate}
              onEditProfile={() => {}} // Removed old dialog functionality
              isProfileSaved={isProfileSaved}
              profileId={profileId}
              onGenerateAI={handleGenerateAI}
              generatingAI={generatingAI}
              onHasChanges={setHasProfileChanges}
            />
          </div>

          {/* Beautiful Profile Showcase Card - Moved to middle */}
          <div className="w-full">
            <div className="xl:h-[600px]">
              <ProfileShowcaseCard 
                profile={profile}
                mockStats={mockStats}
                onUpdate={handleProfileUpdate}
                onGenerateAI={handleGenerateAI}
                generatingAI={generatingAI}
                hasProfileChanges={hasProfileChanges}
              />
            </div>
          </div>

          {/* Aimeo Markdown Component with Chatbot Credits below */}
          <div className="w-full space-y-6">
            <div className="xl:h-[540px]">
              <AimeoMarkdown profile={profile} profileId={profileId} />
            </div>
            {/* Chatbot Credit Indicator - positioned directly below Aimeo Markdown */}
            <ChatbotCreditIndicator />
          </div>
        </div>

        </div>
      </div>
      <LandingFooter />
    </div>
  );
};

export default MyProfile;

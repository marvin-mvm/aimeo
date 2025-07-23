
import { useState, useCallback } from "react";
import { ProfileWelcomeCard } from "@/components/profile/ProfileWelcomeCard";
import { AISummary } from "@/components/profile/AISummary";
import { AimeoMarkdown } from "@/components/profile/AimeoMarkdown";
import { ProfileShowcaseCard } from "@/components/profile/ProfileShowcaseCard";
import { ProfileHeader } from "@/components/profile/dashboard/ProfileHeader";
import { ProfileStats } from "@/components/profile/dashboard/ProfileStats";
import { SocialLinks } from "@/components/profile/SocialLinks";

import { useProfileData } from "@/hooks/useProfileData";
import { useProfileCompletion } from "@/hooks/useProfileCompletion";
import { useAutoLinkCreation } from "@/hooks/useAutoLinkCreation";

const MyProfile = () => {
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);
  const [hasProfileChanges, setHasProfileChanges] = useState(false);
  
  // Use existing profile data hook
  const { 
    profile, 
    setProfile, 
    generatingAI,
    generateAISummary 
  } = useProfileData();

  // Use profile completion hook
  const profileCompletion = useProfileCompletion();
  const { isNewUser, percentage } = profileCompletion;

  const handleProfileUpdate = useCallback((updates: Partial<typeof profile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  }, [setProfile]);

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6 text-[85%]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <ProfileHeader />

        {/* Welcome Card for New Users */}
        {isNewUser && <ProfileWelcomeCard />}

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
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Professional Profile Component */}
          <div className="w-full space-y-6">
            <div className="h-[600px]">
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
          </div>

          {/* Aimeo Markdown Component */}
          <div className="w-full space-y-6">
            <div className="h-[600px]">
              <AimeoMarkdown profile={profile} profileId={profileId} />
            </div>
          </div>

          {/* Beautiful Profile Showcase Card */}
          <div className="w-full h-[600px] space-y-6">
            <ProfileShowcaseCard 
              profile={profile}
              mockStats={mockStats}
              onUpdate={handleProfileUpdate}
              onGenerateAI={handleGenerateAI}
              generatingAI={generatingAI}
              hasProfileChanges={hasProfileChanges}
            />
            
            {/* Social Links Section - Standalone */}
            <div className="w-full">
              <SocialLinks 
                profile={profile}
                onUpdate={handleProfileUpdate}
                isProfileSaved={isProfileSaved}
                profileId={profileId}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyProfile;

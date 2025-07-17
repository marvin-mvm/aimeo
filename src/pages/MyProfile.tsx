import { useState, useCallback } from "react";
import { ProfileWelcomeCard } from "@/components/profile/ProfileWelcomeCard";
import { ProfileCompletionCard } from "@/components/profile/ProfileCompletionCard";
import { ProfileGuidanceTooltips } from "@/components/profile/ProfileGuidanceTooltips";
import { AISummary } from "@/components/profile/AISummary";
import { AimeoMarkdown } from "@/components/profile/AimeoMarkdown";
import { ProfileShowcaseCard } from "@/components/profile/ProfileShowcaseCard";
import { ProfileHeader } from "@/components/profile/dashboard/ProfileHeader";
import { ProfileStats } from "@/components/profile/dashboard/ProfileStats";
import { LinksAndPortfolio } from "@/components/profile/LinksAndPortfolio";
import { useProfileData } from "@/hooks/useProfileData";
import { useProfileCompletion } from "@/hooks/useProfileCompletion";

const MyProfile = () => {
  const [showProfileCompletion, setShowProfileCompletion] = useState(false);
  
  // Use existing profile data hook
  const { 
    profile, 
    setProfile, 
    generatingAI,
    calculatePoints, 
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

        {/* Collapsible Profile Completion Section */}
        {showProfileCompletion && (
          <div className="w-full mb-6 animate-fade-in">
            <ProfileCompletionCard onSectionClick={handleSectionClick} />
          </div>
        )}

        {/* Profile Showcase Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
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
            />
          </div>

          {/* Aimeo Markdown Component */}
          <div className="w-full">
            <AimeoMarkdown profile={profile} profileId={profileId} />
          </div>

          {/* Beautiful Profile Showcase Card */}
          <div className="w-full">
            <ProfileShowcaseCard 
              profile={profile}
              points={calculatePoints()}
              mockStats={mockStats}
              onUpdate={handleProfileUpdate}
            />
          </div>
        </div>

        {/* Links and Portfolio Section */}
        <div className="max-w-4xl mx-auto mb-8">
          <LinksAndPortfolio 
            profile={profile}
            onUpdate={handleProfileUpdate}
            isProfileSaved={isProfileSaved}
            profileId={profileId}
          />
        </div>

        {/* Guidance Tooltips for New Users */}
        <ProfileGuidanceTooltips currentSection={null} />
      </div>
    </div>
  );
};

export default MyProfile;

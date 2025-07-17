
import { useProfileData } from "@/hooks/useProfileData";
import { BasicInfo } from "@/components/profile/BasicInfo";
import { LinkManagement } from "@/components/profile/LinkManagement";
import { AISummary } from "@/components/profile/AISummary";
import { ProjectManagement } from "@/components/profile/ProjectManagement";
import { ProductManagement } from "@/components/profile/ProductManagement";
import { OfferManagement } from "@/components/profile/OfferManagement";
import { AskManagement } from "@/components/profile/AskManagement";
import { ProfileWelcomeCard } from "@/components/profile/ProfileWelcomeCard";

export const ProfileCreation = () => {
  const { 
    profile, 
    setProfile, 
    generatingAI,
    calculatePoints, 
    generateAISummary 
  } = useProfileData();

  const handleProfileUpdate = (updates: Partial<typeof profile>) => {
    console.log('ProfileCreation handleProfileUpdate called with:', updates);
    console.log('Current profile before update:', profile);
    
    setProfile(prev => {
      const newProfile = { ...prev, ...updates };
      console.log('New profile after update:', newProfile);
      return newProfile;
    });
  };

  const handleGenerateAI = async () => {
    await generateAISummary();
  };

  const isProfileSaved = !!(profile as any).id;
  const profileId = (profile as any).id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ProfileWelcomeCard />

      <BasicInfo 
        profile={profile} 
        onUpdate={handleProfileUpdate} 
        points={calculatePoints()} 
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />
      
      <LinkManagement 
        profile={profile} 
        onUpdate={handleProfileUpdate}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />

      <AISummary
        profile={profile}
        onUpdate={handleProfileUpdate}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />

      <ProjectManagement 
        profile={profile} 
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />

      <ProductManagement 
        profile={profile} 
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />

      <OfferManagement 
        profile={profile} 
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />

      <AskManagement 
        profile={profile} 
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
      />
    </div>
  );
};

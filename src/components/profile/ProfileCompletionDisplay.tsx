import { useState } from "react";
import { ProfileData } from "@/types/profile";
import { ProfileCompletionTabbed } from "./ProfileCompletionTabbed";

interface ProfileCompletionDisplayProps {
  profile: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
  onSectionClick?: (section: string) => void;
}

export const ProfileCompletionDisplay = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId,
  onSectionClick
}: ProfileCompletionDisplayProps) => {
  const [activeTab, setActiveTab] = useState<'completion' | 'url'>('completion');

  const handleTabChange = (tab: 'completion' | 'url') => {
    setActiveTab(tab);
  };

  return (
    <ProfileCompletionTabbed
      profile={profile}
      onUpdate={onUpdate}
      isProfileSaved={isProfileSaved}
      profileId={profileId}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      onSectionClick={onSectionClick}
    />
  );
};
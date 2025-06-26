
import { useState, useEffect } from "react";
import { ProfileData } from "@/types/profile";
import { useProfileLoader } from "./useProfileLoader";
import { useProfileSaver } from "./useProfileSaver";
import { useAISummary } from "./useAISummary";

export const useProfileData = () => {
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    surname: '',
    nickname: '',
    birthday: '',
    country: '',
    workDescription: '',
    bio: '',
    socialLinks: [],
    projects: [],
    aiSummary: ''
  });

  const { profileId, setProfileId, loadExistingProfile } = useProfileLoader();
  const { loading, saveProfile: saveProfileInternal, calculatePoints } = useProfileSaver();
  const { generatingAI, generateAISummary: generateAISummaryInternal } = useAISummary();

  useEffect(() => {
    const initializeProfile = async () => {
      const loadedProfile = await loadExistingProfile();
      setProfile(loadedProfile);
    };
    
    initializeProfile();
  }, []);

  const saveProfile = () => {
    saveProfileInternal(profile, profileId, setProfileId);
  };

  const generateAISummary = () => {
    generateAISummaryInternal(profile, setProfile);
  };

  return {
    profile,
    setProfile,
    loading,
    generatingAI,
    calculatePoints: () => calculatePoints(profile),
    saveProfile,
    generateAISummary
  };
};

// Re-export types for backward compatibility
export type { SocialLink, Project, ProfileData } from "@/types/profile";

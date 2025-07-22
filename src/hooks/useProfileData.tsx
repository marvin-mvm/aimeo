
import { useState, useEffect } from "react";
import { ProfileData } from "@/types/profile";
import { useProfileLoader } from "./useProfileLoader";
import { useProfileSaver } from "./useProfileSaver";
import { useAISummary } from "./useAISummary";

export const useProfileData = () => {
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    surname: '',
    age: 0,
    country: '',
    socialLinks: [],
    workPlatformLinks: [],
    aiSummary: ''
  });

  const { profileId, setProfileId, loadExistingProfile } = useProfileLoader();
  const { loading, saveProfile: saveProfileInternal, calculatePoints } = useProfileSaver();
  const { generatingAI, generateAISummary: generateAISummaryInternal } = useAISummary();

  useEffect(() => {
    const initializeProfile = async () => {
      // Check for stored persona data from AI-ME flow first
      const storedPersonaData = localStorage.getItem('aimeo-generated-persona');
      if (storedPersonaData) {
        try {
          const personaData = JSON.parse(storedPersonaData);
          
          // Pre-populate profile with persona data
          const prePopulatedProfile = {
            name: personaData.name || '',
            surname: '',
            age: 0,
            country: '',
            socialLinks: [],
            workPlatformLinks: [],
            aiSummary: personaData.persona || ''
          };
          setProfile(prePopulatedProfile);
          
          // Store additional data for later use in profile creation
          localStorage.setItem('aimeo-source-link-data', JSON.stringify({
            url: personaData.sourceUrl,
            title: personaData.sourceTitle,
            description: personaData.sourceDescription,
            scrapedContent: personaData.scrapedContent,
            scrapedDataDescription: personaData.scrapedDataDescription
          }));
          
          // Clear the main persona data but keep source link data for profile setup
          localStorage.removeItem('aimeo-generated-persona');
          return;
        } catch (error) {
          console.error('Error parsing stored persona data:', error);
          localStorage.removeItem('aimeo-generated-persona');
        }
      }
      
      // Fallback to loading existing profile if no persona data
      const loadedProfile = await loadExistingProfile();
      setProfile(loadedProfile);
    };
    
    initializeProfile();
  }, []);

  const saveProfile = async (): Promise<boolean> => {
    return await saveProfileInternal(profile, profileId, setProfileId);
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
export type { SocialLink, ProfileData } from "@/types/profile";

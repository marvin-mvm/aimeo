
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
      console.log('useProfileData: Starting profile initialization...');
      
      // PRIORITY 1: Always load existing profile first to preserve data
      console.log('useProfileData: Loading existing profile...');
      const loadedProfile = await loadExistingProfile();
      console.log('useProfileData: Loaded profile data:', {
        name: loadedProfile.name,
        linksCount: (loadedProfile as any).links?.length || 0,
        profileId: (loadedProfile as any).id
      });
      
      // PRIORITY 2: Check for stored persona data from AI-ME flow
      const storedPersonaData = localStorage.getItem('aimeo-generated-persona');
      if (storedPersonaData && !loadedProfile.name) {
        // Only use persona data if we don't have existing profile data
        try {
          console.log('useProfileData: Found persona data, applying to empty profile...');
          const personaData = JSON.parse(storedPersonaData);
          
          // Merge persona data with loaded profile (preserving existing data)
          const mergedProfile = {
            ...loadedProfile,
            name: loadedProfile.name || personaData.name || '',
            aiSummary: loadedProfile.aiSummary || personaData.persona || ''
          };
          
          console.log('useProfileData: Setting merged profile with persona data');
          setProfile(mergedProfile);
          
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
          console.error('useProfileData: Error parsing stored persona data:', error);
          localStorage.removeItem('aimeo-generated-persona');
        }
      }
      
      // Set the loaded profile (this preserves existing links and data)
      console.log('useProfileData: Setting loaded profile as final profile');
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

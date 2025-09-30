
import { supabase } from "@/integrations/supabase/client";
import { ProfileData } from "@/types/profile";
import { calculateProfilePoints } from "@/utils/pointsCalculator";

export const useProfileDatabase = () => {
  const saveProfileToDatabase = async (
    profile: ProfileData,
    profileId: string | null,
    setProfileId: (id: string) => void,
    userId: string
  ): Promise<string> => {
    let currentProfileId = profileId;

    const profileData = {
      name: profile.name,
      surname: profile.surname || null,
      age: profile.age || null,
      country: profile.country || null,
      bio: profile.workDescription || null,
      avatar_url: profile.avatar_url || null,
      points: calculateProfilePoints(profile),
      ai_summary: profile.aiSummary || null,
      updated_at: new Date().toISOString()
    };

    if (currentProfileId) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update(profileData)
        .eq('id', currentProfileId);

      if (profileError) throw profileError;
    } else {
      const { data: newProfileData, error: profileError } = await supabase
        .from('profiles')
        .insert({
          user_id: userId,
          ...profileData
        })
        .select()
        .single();

      if (profileError) throw profileError;
      currentProfileId = newProfileData.id;
      setProfileId(currentProfileId);
    }

    return currentProfileId;
  };

  return {
    saveProfileToDatabase
  };
};

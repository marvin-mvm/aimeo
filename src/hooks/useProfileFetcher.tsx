
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useProfileFetcher = () => {
  const { toast } = useToast();

  const fetchProfileData = async (identifier: string) => {
    console.log('Fetching profile with identifier:', identifier);
    
    try {
      // Use the secure profile edge function that has service role access
      const { data: response, error } = await supabase.functions.invoke('profile', {
        body: { profile_identifier: identifier }
      });

      if (error) {
        console.error('Error fetching profile:', error);
        // Don't show error toast for 404 or when profile doesn't exist
        // This is normal for new users who haven't completed their profile
        return null;
      }

      if (!response) {
        console.log('Profile not found');
        return null;
      }

      // Map the response from the edge function to match expected format
      const completeProfileData = {
        id: response.id,
        user_id: response.user_id,
        name: response.name,
        surname: response.surname,
        bio: response.bio,
        country: response.country,
        age: response.age,
        points: response.points,
        ai_summary: response.ai_summary,
        avatar_url: response.avatar_url,
        created_at: response.created_at,
        slug: response.slug,
        is_public: response.is_public,
        menu_visibility: response.menu_visibility,
        project_count: response.projects?.length || 0,
        social_links_count: response.social_links?.length || 0
      };
      
      console.log('Profile found:', completeProfileData);
      return completeProfileData;
    } catch (error) {
      console.error('Error fetching profile:', error);
      // Silently handle errors for new users without showing error toast
      return null;
    }
  };

  return { fetchProfileData };
};

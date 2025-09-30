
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
        if (error.status !== 404) {
          toast({
            title: "Error",
            description: "Failed to load profile. Please try again.",
            variant: "destructive"
          });
        }
        return null;
      }

      if (!response) {
        console.log('Profile not found');
        return null;
      }

      // Map the response from the edge function to match expected format
      const completeProfileData = {
        id: response.id,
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
        project_count: response.projects?.length || 0,
        social_links_count: response.social_links?.length || 0
      };
      
      console.log('Profile found:', completeProfileData);
      return completeProfileData;
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile. Please try again.",
        variant: "destructive"
      });
      return null;
    }
  };

  return { fetchProfileData };
};

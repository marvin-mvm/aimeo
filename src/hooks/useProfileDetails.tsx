
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";

export const useProfileDetails = () => {
  const fetchProjectsAndSocialLinks = async (profileId: string, user: User | null) => {
    let projects = [];
    let social_links = [];

    // The user should be available now since userLoading is false
    if (user) {
      console.log('User is authenticated, fetching projects and social links');
      
      try {
        const [projectsResponse, socialLinksResponse] = await Promise.all([
          supabase
            .from('projects')
            .select('id, title, description, image_url')
            .eq('profile_id', profileId),
          supabase
            .from('social_links')
            .select('id, platform, url')
            .eq('profile_id', profileId)
        ]);

        if (projectsResponse.error) {
          console.error('Error fetching projects:', projectsResponse.error);
        } else {
          projects = projectsResponse.data || [];
          console.log('Projects fetched successfully:', projects);
        }

        if (socialLinksResponse.error) {
          console.error('Error fetching social links:', socialLinksResponse.error);
        } else {
          social_links = socialLinksResponse.data || [];
          console.log('Social links fetched successfully:', social_links);
        }
      } catch (err) {
        console.error('Exception when fetching projects/social links:', err);
      }
    } else {
      console.log('User not authenticated, skipping projects and social links');
    }

    return { projects, social_links };
  };

  return { fetchProjectsAndSocialLinks };
};

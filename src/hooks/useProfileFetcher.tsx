
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useProfileFetcher = () => {
  const { toast } = useToast();

  const fetchProfileData = async (id: string) => {
    console.log('Fetching profile with ID:', id);
    
    // First try the public_profiles view (for profiles with points > 0)
    const { data: publicProfileData, error: publicProfileError } = await supabase
      .from('public_profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (!publicProfileError && publicProfileData) {
      console.log('Profile found in public_profiles view:', publicProfileData);
      return publicProfileData;
    } 
    
    if (publicProfileError && publicProfileError.code !== 'PGRST116') {
      // PGRST116 is "not found" error, which is expected for new users
      console.error('Error fetching from public_profiles:', publicProfileError);
    } else {
      console.log('Profile not found in public_profiles view, trying profiles table directly');
    }

    // Fallback: query the profiles table directly (this will include profiles with 0 points)
    const { data: directProfileData, error: directProfileError } = await supabase
      .from('profiles')
      .select(`
        id,
        name,
        surname,
        nickname,
        bio,
        work_description,
        country,
        birthday,
        points,
        ai_summary,
        created_at
      `)
      .eq('id', id)
      .maybeSingle();

    if (directProfileError) {
      console.error('Error fetching profile from profiles table:', directProfileError);
      if (directProfileError.code !== 'PGRST116') {
        toast({
          title: "Error",
          description: "Failed to load profile. Please try again.",
          variant: "destructive"
        });
      }
      return null;
    }

    if (!directProfileData) {
      console.log('Profile not found in profiles table either');
      return null;
    }

    // Manually calculate counts for profiles not in public_profiles view
    try {
      const [projectsResponse, socialLinksResponse] = await Promise.all([
        supabase
          .from('projects')
          .select('id', { count: 'exact' })
          .eq('profile_id', id),
        supabase
          .from('social_links')
          .select('id', { count: 'exact' })
          .eq('profile_id', id)
      ]);

      const profileData = {
        ...directProfileData,
        project_count: projectsResponse.data?.length || 0,
        social_links_count: socialLinksResponse.data?.length || 0
      };
      
      console.log('Profile found in profiles table:', profileData);
      return profileData;
    } catch (error) {
      console.error('Error fetching counts:', error);
      // Use profile data without counts if counting fails
      const profileData = {
        ...directProfileData,
        project_count: 0,
        social_links_count: 0
      };
      return profileData;
    }
  };

  return { fetchProfileData };
};

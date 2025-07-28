
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useProfileFetcher = () => {
  const { toast } = useToast();

  const fetchProfileData = async (identifier: string) => {
    console.log('Fetching profile with identifier:', identifier);
    
    // Check if identifier is a UUID (36 characters with hyphens) or a slug
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier);
    
    console.log('Is UUID:', isUUID, 'Querying by:', isUUID ? 'id' : 'slug');
    
    // Query the profiles table using appropriate field
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select(`
        id,
        name,
        surname,
        bio,
        country,
        age,
        points,
        ai_summary,
        created_at,
        slug
      `)
      .eq(isUUID ? 'id' : 'slug', identifier)
      .maybeSingle();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      if (profileError.code !== 'PGRST116') {
        toast({
          title: "Error",
          description: "Failed to load profile. Please try again.",
          variant: "destructive"
        });
      }
      return null;
    }

    if (!profileData) {
      console.log('Profile not found');
      return null;
    }

    // Calculate counts manually
    try {
      // Use the actual profile ID for database queries (not the slug)
      const profileId = profileData.id;
      console.log('Using profile ID for queries:', profileId);
      
      const [projectsResponse, linksResponse, socialLinksResponse] = await Promise.all([
        supabase
          .from('projects')
          .select('id', { count: 'exact' })
          .eq('profile_id', profileId),
        supabase
          .from('links')
          .select('id', { count: 'exact' })
          .eq('profile_id', profileId),
        supabase
          .from('social_links')
          .select('id', { count: 'exact' })
          .eq('profile_id', profileId)
      ]);

      const completeProfileData = {
        id: profileData.id,
        name: profileData.name,
        surname: profileData.surname,
        bio: profileData.bio,
        country: profileData.country,
        age: profileData.age,
        points: profileData.points,
        ai_summary: profileData.ai_summary,
        created_at: profileData.created_at,
        slug: profileData.slug,
        project_count: projectsResponse.data?.length || 0,
        social_links_count: socialLinksResponse.data?.length || 0
      };
      
      console.log('Links count:', linksResponse.data?.length || 0);
      console.log('Social links count:', socialLinksResponse.data?.length || 0);
      
      console.log('Profile found:', completeProfileData);
      return completeProfileData;
    } catch (error) {
      console.error('Error fetching counts:', error);
      // Use profile data without counts if counting fails
      const completeProfileData = {
        id: profileData.id,
        name: profileData.name,
        surname: profileData.surname,
        bio: profileData.bio,
        country: profileData.country,
        age: profileData.age,
        points: profileData.points,
        ai_summary: profileData.ai_summary,
        created_at: profileData.created_at,
        slug: profileData.slug,
        project_count: 0,
        social_links_count: 0
      };
      return completeProfileData;
    }
  };

  return { fetchProfileData };
};

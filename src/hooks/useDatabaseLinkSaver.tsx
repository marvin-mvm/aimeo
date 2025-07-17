
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/types/link";

export const useDatabaseLinkSaver = () => {
  const saveNewLinkToDatabase = async (link: Link): Promise<string | null> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (!profileData) {
        throw new Error('Profile not found');
      }

      // Check if a link with this URL already exists for this profile
      const { data: existingLink } = await supabase
        .from('links')
        .select('id')
        .eq('profile_id', profileData.id)
        .eq('url', link.url)
        .single();

      if (existingLink) {
        console.log('Link with this URL already exists:', existingLink.id);
        return existingLink.id;
      }

      console.log('Saving new link to database:', link);
      
      const { data: savedLink, error } = await supabase
        .from('links')
        .insert({
          profile_id: profileData.id,
          url: link.url,
          title: link.title || null,
          description: link.description || null,
          scraping_status: 'pending'
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving link to database:', error);
        throw error;
      }

      console.log('Link saved to database:', savedLink);
      return savedLink.id;
    } catch (error) {
      console.error('Error in saveNewLinkToDatabase:', error);
      throw error;
    }
  };

  return { saveNewLinkToDatabase };
};

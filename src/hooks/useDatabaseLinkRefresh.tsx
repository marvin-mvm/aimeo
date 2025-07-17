
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/types/link";

export const useDatabaseLinkRefresh = () => {
  const refreshLinksFromDatabase = async (onUpdate: (updates: any) => void, profile: any) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        console.log('No session found, cannot refresh links');
        return null;
      }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (!profileData) {
        console.log('No profile found, cannot refresh links');
        return null;
      }

      console.log('Refreshing links for profile:', profileData.id);

      const { data: refreshedLinks, error } = await supabase
        .from('links')
        .select('*')
        .eq('profile_id', profileData.id)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error refreshing links:', error);
        return null;
      }

      if (refreshedLinks) {
        const refreshedLinksFormatted = refreshedLinks.map(dbLink => ({
          id: dbLink.id,
          url: dbLink.url,
          title: dbLink.title || '',
          description: dbLink.description || '',
          scraped_content: dbLink.scraped_content || '',
          content_analysis: dbLink.content_analysis,
          content_summary: dbLink.content_summary,
          scraped_at: dbLink.scraped_at || '',
          scraping_status: (dbLink.scraping_status || 'pending') as 'pending' | 'processing' | 'completed' | 'failed',
          error_message: dbLink.error_message
        }));

        console.log('Refreshed links from database:', refreshedLinksFormatted);
        
        // Update the complete profile with refreshed links
        const updatedProfile = {
          ...profile,
          links: refreshedLinksFormatted
        };
        
        onUpdate(updatedProfile);
        
        return refreshedLinksFormatted;
      }
    } catch (error) {
      console.error('Error refreshing links from database:', error);
      return null;
    }
  };

  return { refreshLinksFromDatabase };
};

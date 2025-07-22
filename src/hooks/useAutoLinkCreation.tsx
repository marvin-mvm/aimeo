import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AutoLinkCreationProps {
  profileId?: string;
  isProfileSaved?: boolean;
}

export const useAutoLinkCreation = ({ profileId, isProfileSaved }: AutoLinkCreationProps) => {
  const { toast } = useToast();

  useEffect(() => {
    const createSourceLink = async () => {
      // Only proceed if profile is saved and we have the stored source link data
      if (!isProfileSaved || !profileId) return;

      const storedLinkData = localStorage.getItem('aimeo-source-link-data');
      if (!storedLinkData) return;

      try {
        const linkData = JSON.parse(storedLinkData);
        
        // Check if we already have this link to avoid duplicates
        const { data: existingLink } = await supabase
          .from('links')
          .select('id')
          .eq('profile_id', profileId)
          .eq('url', linkData.url)
          .single();

        if (existingLink) {
          // Link already exists, clear the stored data
          localStorage.removeItem('aimeo-source-link-data');
          return;
        }

        // Create the link entry
        const { error } = await supabase
          .from('links')
          .insert({
            profile_id: profileId,
            url: linkData.url,
            title: linkData.title,
            description: linkData.description,
            scraped_content: linkData.scrapedContent,
            content_summary: linkData.scrapedDataDescription,
            scraping_status: 'completed',
            scraped_at: new Date().toISOString()
          });

        if (error) {
          console.error('Error creating source link:', error);
          return;
        }

        // Clear the stored data after successful creation
        localStorage.removeItem('aimeo-source-link-data');
        
        toast({
          title: "Source Link Added",
          description: "Your original source link has been automatically added to your profile.",
        });

      } catch (error) {
        console.error('Error processing stored link data:', error);
        localStorage.removeItem('aimeo-source-link-data');
      }
    };

    createSourceLink();
  }, [profileId, isProfileSaved, toast]);

  return {};
};
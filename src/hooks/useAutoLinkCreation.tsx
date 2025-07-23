import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Link } from '@/types/link';

interface AutoLinkCreationProps {
  profileId?: string;
  isProfileSaved?: boolean;
  onLinkCreated?: (link: Link) => void;
}

export const useAutoLinkCreation = ({ profileId, isProfileSaved, onLinkCreated }: AutoLinkCreationProps) => {
  const { toast } = useToast();

  useEffect(() => {
    const createSourceLink = async () => {
      const storedLinkData = localStorage.getItem('aimeo-source-link-data');
      if (!storedLinkData) return;

      try {
        const linkData = JSON.parse(storedLinkData);
        
        // If profile is saved, create the link in database
        if (isProfileSaved && profileId) {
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

          // Create the link entry in database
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
        } else {
          // Profile not saved yet, create local link object for immediate display
          const tempLink: Link = {
            id: crypto.randomUUID(),
            url: linkData.url,
            title: linkData.title || '',
            description: linkData.description || '',
            scraped_content: linkData.scrapedContent || '',
            content_analysis: null,
            content_summary: linkData.scrapedDataDescription || '',
            scraped_at: new Date().toISOString(),
            scraping_status: 'completed',
            error_message: null
          };

          // Notify parent component about the new link
          onLinkCreated?.(tempLink);
          
          // Don't clear the stored data yet - it will be used when profile is saved
        }
      } catch (error) {
        console.error('Error processing stored link data:', error);
        localStorage.removeItem('aimeo-source-link-data');
      }
    };

    createSourceLink();
  }, [profileId, isProfileSaved, onLinkCreated, toast]);

  return {};
};
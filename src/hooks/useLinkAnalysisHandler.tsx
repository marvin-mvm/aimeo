
import { Link } from "@/types/link";
import { useToast } from "@/hooks/use-toast";
import { useDatabaseLinkRefresh } from "./useDatabaseLinkRefresh";
import { useDatabaseLinkSaver } from "./useDatabaseLinkSaver";
import { useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

export const useLinkAnalysisHandler = () => {
  const { toast } = useToast();
  const { refreshLinksFromDatabase } = useDatabaseLinkRefresh();
  const { saveNewLinkToDatabase } = useDatabaseLinkSaver();
  const processingLinks = useRef(new Set<string>());

  const checkIfLinkExistsInDatabase = async (linkId: string): Promise<boolean> => {
    try {
      const { data, error } = await supabase
        .from('links')
        .select('id')
        .eq('id', linkId)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking link existence:', error);
        return false;
      }

      return !!data;
    } catch (error) {
      console.error('Error in checkIfLinkExistsInDatabase:', error);
      return false;
    }
  };

  const handleCheckLink = async (
    linkId: string,
    checkLink: (linkId: string, links: Link[], onUpdate: (updatedLinks: Link[]) => void) => Promise<void>,
    links: Link[],
    profile: any,
    onUpdate: (updates: any) => void,
    onSaveProfile?: () => Promise<boolean>
  ) => {
    // Prevent duplicate submissions with better logging
    if (processingLinks.current.has(linkId)) {
      console.log('Link analysis already in progress for:', linkId, 'Current processing:', Array.from(processingLinks.current));
      return;
    }

    console.log('Starting handleCheckLink for:', linkId, 'Processing set before:', Array.from(processingLinks.current));

    try {
      // Mark link as being processed immediately
      processingLinks.current.add(linkId);
      console.log('Added to processing set:', linkId, 'Current set:', Array.from(processingLinks.current));

      // Check if profile has required name field
      if (!profile.name) {
        toast({
          title: "Missing Information",
          description: "Please fill in your name before analyzing links.",
          variant: "destructive"
        });
        return;
      }

      const linkToCheck = links.find((link: Link) => link.id === linkId);
      if (!linkToCheck) {
        console.error('Link not found with ID:', linkId);
        console.log('Available links:', links.map(l => ({ id: l.id, url: l.url })));
        toast({
          title: "Error",
          description: "Link not found.",
          variant: "destructive"
        });
        return;
      }

      console.log('Processing link check for:', { linkId, url: linkToCheck.url, status: linkToCheck.scraping_status });

      // Check if this link exists in the database
      const existsInDatabase = await checkIfLinkExistsInDatabase(linkId);
      console.log('Link exists in database:', existsInDatabase);

      let finalLinkId = linkId;
      
      if (!existsInDatabase) {
        console.log('Detected new link that needs to be saved first:', linkToCheck);
        
        // Auto-save profile first if needed
        if (onSaveProfile) {
          console.log('Auto-saving profile before saving new link...');
          const saveSuccess = await onSaveProfile();
          
          if (!saveSuccess) {
            toast({
              title: "Save Failed",
              description: "Could not save profile. Please try again.",
              variant: "destructive"
            });
            return;
          }
          
          // Wait for database consistency
          await new Promise(resolve => setTimeout(resolve, 500));
        }

        // Save the new link to database and get the real database ID
        const databaseLinkId = await saveNewLinkToDatabase(linkToCheck);
        
        if (!databaseLinkId) {
          toast({
            title: "Error", 
            description: "Failed to save link to database.",
            variant: "destructive"
          });
          return;
        }

        console.log('Link saved to database with ID:', databaseLinkId);

        // Update local state with the database ID
        const updatedLinks = links.map((link: Link) =>
          link.id === linkId 
            ? { ...link, id: databaseLinkId }
            : link
        );
        
        onUpdate({
          ...profile,
          links: updatedLinks
        } as any);
        
        // Use the database ID for analysis
        finalLinkId = databaseLinkId;
        
        // Update processing set to track the new ID
        processingLinks.current.delete(linkId);
        processingLinks.current.add(databaseLinkId);
        
        // Wait a bit more for database consistency
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update the links array reference for the checkLink call
        links = updatedLinks;
      }

      // Now proceed with link analysis using the correct database ID
      console.log('Starting link analysis with final ID:', finalLinkId);
      
      await checkLink(finalLinkId, links, (updatedLinks) => {
        console.log('Link check completed, updating links immediately:', updatedLinks.length, 'links');
        
        // Update the profile state immediately with the new links data
        const updatedProfile = {
          ...profile,
          links: updatedLinks
        };
        
        console.log('Updating profile with new links:', updatedProfile);
        onUpdate(updatedProfile);
      });

    } catch (error) {
      console.error('Error in handleCheckLink:', error);
      toast({
        title: "Error",
        description: "Failed to analyze link. Please try again.",
        variant: "destructive"
      });
    } finally {
      // Always remove link from processing set, regardless of which ID we're using
      processingLinks.current.delete(linkId);
      if (linkId !== linkId) { // If we changed the ID during processing
        processingLinks.current.delete(linkId);
      }
      console.log('Removed from processing set:', linkId, 'Final set:', Array.from(processingLinks.current));
    }
  };

  return { handleCheckLink };
};

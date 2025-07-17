
import { supabase } from "@/integrations/supabase/client";

export const useLinksDatabase = () => {
  const saveLinksToDatabase = async (profileLinks: any[], profileId: string) => {
    console.log('=== DATABASE SAVE LINKS FLOW START ===');
    console.log('saveLinksToDatabase called with:', { profileLinks: profileLinks.map(l => ({ id: l.id, url: l.url })), profileId });
    
    // Get existing links from database to check which ones already exist
    const { data: existingLinks, error: fetchError } = await supabase
      .from('links')
      .select('id, url')
      .eq('profile_id', profileId);

    if (fetchError) {
      console.error('Error fetching existing links:', fetchError);
      throw fetchError;
    }

    console.log('Existing links from database:', existingLinks?.map(l => ({ id: l.id, url: l.url })));

    const existingLinkIds = existingLinks?.map(link => link.id) || [];
    const existingUrls = existingLinks?.map(link => link.url) || [];
    
    // Get current link IDs from the profile
    const currentLinkIds = profileLinks.map((link: any) => link.id);
    console.log('Current link IDs from profile:', currentLinkIds);
    
    // Find links that need to be deleted (exist in DB but not in current profile)
    const linksToDelete = existingLinkIds.filter(id => !currentLinkIds.includes(id));
    console.log('Links to delete from database:', linksToDelete);
    
    // Delete removed links first - this is crucial for the deletion to work
    if (linksToDelete.length > 0) {
      console.log('=== DELETING LINKS FROM DATABASE ===');
      console.log('Deleting links:', linksToDelete);
      const { error: deleteError } = await supabase
        .from('links')
        .delete()
        .in('id', linksToDelete);

      if (deleteError) {
        console.error('Error deleting links:', deleteError);
        throw deleteError;
      } else {
        console.log('Successfully deleted links from database:', linksToDelete);
      }
    }
    
    // Separate new links from existing ones that need updates
    const newLinks = profileLinks.filter((link: any) => 
      link.url && 
      !existingLinkIds.includes(link.id) &&
      !existingUrls.includes(link.url)
    );
    
    // Handle existing links that need updates
    const existingLinksToUpdate = profileLinks.filter((link: any) => 
      existingLinkIds.includes(link.id)
    );

    console.log('New links to insert:', newLinks.map(l => ({ id: l.id, url: l.url })));
    console.log('Existing links to update:', existingLinksToUpdate.map(l => ({ id: l.id, url: l.url })));

    // Insert new links
    if (newLinks.length > 0) {
      const linksToInsert = newLinks.map((link: any) => ({
        profile_id: profileId,
        url: link.url,
        title: link.title || null,
        description: link.description || null,
        scraping_status: 'pending'
      }));

      console.log('Inserting new links:', linksToInsert);
      const { error: linksError } = await supabase
        .from('links')
        .insert(linksToInsert);

      if (linksError) {
        console.error('Error inserting links:', linksError);
        throw linksError;
      } else {
        console.log('Successfully inserted new links');
      }
    }

    // Update existing links
    for (const link of existingLinksToUpdate) {
      console.log('Updating link:', link.id);
      const { error: updateError } = await supabase
        .from('links')
        .update({
          url: link.url,
          title: link.title || null,
          description: link.description || null
        })
        .eq('id', link.id);

      if (updateError) {
        console.error('Error updating link:', updateError);
        throw updateError;
      } else {
        console.log('Successfully updated link:', link.id);
      }
    }

    console.log('=== DATABASE SAVE LINKS FLOW END ===');
    console.log('saveLinksToDatabase completed successfully');
  };

  return {
    saveLinksToDatabase
  };
};

import { supabase } from "@/integrations/supabase/client";
import { WorkPlatformLink } from "@/types/profile";

export const useWorkPlatformLinksDatabase = () => {
  const saveWorkPlatformLinksToDatabase = async (workPlatformLinks: WorkPlatformLink[], profileId: string) => {
    console.log('=== SAVING WORK PLATFORM LINKS TO DATABASE ===');
    
    // Filter out links with empty URLs or empty platforms
    const validLinks = workPlatformLinks.filter(link => 
      link.url.trim() !== '' && link.platform.trim() !== ''
    );
    console.log('Valid work platform links to save:', validLinks);
    
    // Get existing work platform links from database
    const { data: existingLinks, error: fetchError } = await supabase
      .from('work_platform_links')
      .select('id, platform, url, title')
      .eq('profile_id', profileId);

    if (fetchError) {
      console.error('Error fetching existing work platform links:', fetchError);
      throw fetchError;
    }

    console.log('Existing work platform links from database:', existingLinks);

    const existingLinkIds = existingLinks?.map(link => link.id) || [];
    const currentLinkIds = validLinks.map(link => link.id);
    
    // Find links that need to be deleted (exist in DB but not in current valid links)
    const linksToDelete = existingLinkIds.filter(id => !currentLinkIds.includes(id));
    console.log('Work platform links to delete:', linksToDelete);
    
    // Delete removed links
    if (linksToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('work_platform_links')
        .delete()
        .in('id', linksToDelete);

      if (deleteError) {
        console.error('Error deleting work platform links:', deleteError);
        throw deleteError;
      }
      console.log('Successfully deleted work platform links:', linksToDelete);
    }
    
    // Separate new links from existing ones that need updates
    const newLinks = validLinks.filter(link => !existingLinkIds.includes(link.id));
    const existingLinksToUpdate = validLinks.filter(link => existingLinkIds.includes(link.id));

    console.log('New work platform links to insert:', newLinks);
    console.log('Existing work platform links to update:', existingLinksToUpdate);

    // Insert new links
    if (newLinks.length > 0) {
      const linksToInsert = newLinks.map(link => ({
        id: link.id,
        profile_id: profileId,
        platform: link.platform,
        url: link.url,
        title: link.title || null
      }));

      const { error: insertError } = await supabase
        .from('work_platform_links')
        .insert(linksToInsert);

      if (insertError) {
        console.error('Error inserting work platform links:', insertError);
        throw insertError;
      }
      console.log('Successfully inserted new work platform links');
    }

    // Update existing links
    for (const link of existingLinksToUpdate) {
      const { error: updateError } = await supabase
        .from('work_platform_links')
        .update({
          platform: link.platform,
          url: link.url,
          title: link.title || null
        })
        .eq('id', link.id);

      if (updateError) {
        console.error('Error updating work platform link:', updateError);
        throw updateError;
      }
      console.log('Successfully updated work platform link:', link.id);
    }

    console.log('=== WORK PLATFORM LINKS SAVE COMPLETED ===');
  };

  return {
    saveWorkPlatformLinksToDatabase
  };
};
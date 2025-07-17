import { supabase } from "@/integrations/supabase/client";
import { SocialLink } from "@/types/profile";

export const useSocialLinksDatabase = () => {
  const saveSocialLinksToDatabase = async (socialLinks: SocialLink[], profileId: string) => {
    console.log('=== SAVING SOCIAL LINKS TO DATABASE ===');
    
    // Filter out links with empty URLs or empty platforms
    const validLinks = socialLinks.filter(link => 
      link.url.trim() !== '' && link.platform.trim() !== ''
    );
    console.log('Valid social links to save:', validLinks);
    
    // Get existing social links from database
    const { data: existingLinks, error: fetchError } = await supabase
      .from('social_links')
      .select('id, platform, url')
      .eq('profile_id', profileId);

    if (fetchError) {
      console.error('Error fetching existing social links:', fetchError);
      throw fetchError;
    }

    console.log('Existing social links from database:', existingLinks);

    const existingLinkIds = existingLinks?.map(link => link.id) || [];
    const currentLinkIds = validLinks.map(link => link.id);
    
    // Find links that need to be deleted (exist in DB but not in current valid links)
    const linksToDelete = existingLinkIds.filter(id => !currentLinkIds.includes(id));
    console.log('Social links to delete:', linksToDelete);
    
    // Delete removed links
    if (linksToDelete.length > 0) {
      const { error: deleteError } = await supabase
        .from('social_links')
        .delete()
        .in('id', linksToDelete);

      if (deleteError) {
        console.error('Error deleting social links:', deleteError);
        throw deleteError;
      }
      console.log('Successfully deleted social links:', linksToDelete);
    }
    
    // Separate new links from existing ones that need updates
    const newLinks = validLinks.filter(link => !existingLinkIds.includes(link.id));
    const existingLinksToUpdate = validLinks.filter(link => existingLinkIds.includes(link.id));

    console.log('New social links to insert:', newLinks);
    console.log('Existing social links to update:', existingLinksToUpdate);

    // Insert new links
    if (newLinks.length > 0) {
      const linksToInsert = newLinks.map(link => ({
        id: link.id,
        profile_id: profileId,
        platform: link.platform,
        url: link.url,
        verification_status: 'unverified'
      }));

      const { error: insertError } = await supabase
        .from('social_links')
        .insert(linksToInsert);

      if (insertError) {
        console.error('Error inserting social links:', insertError);
        throw insertError;
      }
      console.log('Successfully inserted new social links');
    }

    // Update existing links
    for (const link of existingLinksToUpdate) {
      const { error: updateError } = await supabase
        .from('social_links')
        .update({
          platform: link.platform,
          url: link.url
        })
        .eq('id', link.id);

      if (updateError) {
        console.error('Error updating social link:', updateError);
        throw updateError;
      }
      console.log('Successfully updated social link:', link.id);
    }

    console.log('=== SOCIAL LINKS SAVE COMPLETED ===');
  };

  return {
    saveSocialLinksToDatabase
  };
};
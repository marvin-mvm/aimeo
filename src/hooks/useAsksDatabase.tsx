import { supabase } from "@/integrations/supabase/client";

export const useAsksDatabase = () => {
  const saveAsksToDatabase = async (profileAsks: any[], profileId: string) => {
    // Get existing asks from database
    const { data: existingAsks } = await supabase
      .from('asks')
      .select('id, text')
      .eq('profile_id', profileId);

    const existingAskIds = existingAsks?.map(ask => ask.id) || [];
    
    // Separate new asks from existing ones (exclude temp IDs from existing check)
    const newAsks = profileAsks.filter((ask: any) => 
      !existingAskIds.includes(ask.id) || ask.id.startsWith('temp_')
    );
    
    // Handle existing asks (exclude temp IDs)
    const existingAsksToUpdate = profileAsks.filter((ask: any) => 
      existingAskIds.includes(ask.id) && !ask.id.startsWith('temp_')
    );

    // Insert new asks
    if (newAsks.length > 0) {
      const asksToInsert = newAsks.map((ask: any) => ({
        profile_id: profileId,
        text: ask.text,
        cover_photo_url: ask.cover_photo_url || null,
        contact_link: ask.contact_link || null,
        is_active: ask.is_active
      }));

      const { error: asksError } = await supabase
        .from('asks')
        .insert(asksToInsert);

      if (asksError) throw asksError;
    }

    // Update existing asks
    for (const ask of existingAsksToUpdate) {
      const { error: updateError } = await supabase
        .from('asks')
        .update({
          text: ask.text,
          cover_photo_url: ask.cover_photo_url || null,
          contact_link: ask.contact_link || null,
          is_active: ask.is_active
        })
        .eq('id', ask.id);

      if (updateError) {
        console.error('Error updating ask:', updateError);
      }
    }

    // Remove asks that are no longer in the profile
    const currentAskIds = profileAsks.map((ask: any) => ask.id);
    const asksToRemove = existingAskIds.filter(id => !currentAskIds.includes(id));
    
    if (asksToRemove.length > 0) {
      const { error: deleteError } = await supabase
        .from('asks')
        .delete()
        .in('id', asksToRemove);

      if (deleteError) {
        console.error('Error deleting asks:', deleteError);
      }
    }
  };

  const deleteAskFromDatabase = async (askId: string, profileId: string) => {
    console.log('Deleting ask from database:', { askId, profileId });
    
    // Skip database deletion for temporary IDs (asks not yet saved)
    if (askId.startsWith('temp_')) {
      console.log('Skipping database deletion for temporary ask ID');
      return;
    }
    
    const { error } = await supabase
      .from('asks')
      .delete()
      .eq('id', askId)
      .eq('profile_id', profileId);

    if (error) {
      console.error('Error deleting ask from database:', error);
      throw error;
    }
    
    console.log('Ask deleted from database successfully');
  };

  return {
    saveAsksToDatabase,
    deleteAskFromDatabase
  };
};
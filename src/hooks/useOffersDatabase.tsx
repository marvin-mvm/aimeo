import { supabase } from "@/integrations/supabase/client";

export const useOffersDatabase = () => {
  const saveOffersToDatabase = async (profileOffers: any[], profileId: string) => {
    // Get existing offers from database
    const { data: existingOffers } = await supabase
      .from('offers')
      .select('id, text')
      .eq('profile_id', profileId);

    const existingOfferIds = existingOffers?.map(offer => offer.id) || [];
    
    // Separate new offers from existing ones (exclude temp IDs from existing check)
    const newOffers = profileOffers.filter((offer: any) => 
      !existingOfferIds.includes(offer.id) || offer.id.startsWith('temp_')
    );
    
    // Handle existing offers (exclude temp IDs)
    const existingOffersToUpdate = profileOffers.filter((offer: any) => 
      existingOfferIds.includes(offer.id) && !offer.id.startsWith('temp_')
    );

    // Insert new offers
    if (newOffers.length > 0) {
      const offersToInsert = newOffers.map((offer: any) => ({
        profile_id: profileId,
        text: offer.text,
        cover_photo_url: offer.cover_photo_url || null,
        contact_link: offer.contact_link || null,
        is_active: offer.is_active
      }));

      const { error: offersError } = await supabase
        .from('offers')
        .insert(offersToInsert);

      if (offersError) throw offersError;
    }

    // Update existing offers
    for (const offer of existingOffersToUpdate) {
      const { error: updateError } = await supabase
        .from('offers')
        .update({
          text: offer.text,
          cover_photo_url: offer.cover_photo_url || null,
          contact_link: offer.contact_link || null,
          is_active: offer.is_active
        })
        .eq('id', offer.id);

      if (updateError) {
        console.error('Error updating offer:', updateError);
      }
    }

    // Remove offers that are no longer in the profile
    const currentOfferIds = profileOffers.map((offer: any) => offer.id);
    const offersToRemove = existingOfferIds.filter(id => !currentOfferIds.includes(id));
    
    if (offersToRemove.length > 0) {
      const { error: deleteError } = await supabase
        .from('offers')
        .delete()
        .in('id', offersToRemove);

      if (deleteError) {
        console.error('Error deleting offers:', deleteError);
      }
    }
  };

  const deleteOfferFromDatabase = async (offerId: string, profileId: string) => {
    console.log('Deleting offer from database:', { offerId, profileId });
    
    // Skip database deletion for temporary IDs (offers not yet saved)
    if (offerId.startsWith('temp_')) {
      console.log('Skipping database deletion for temporary offer ID');
      return;
    }
    
    const { error } = await supabase
      .from('offers')
      .delete()
      .eq('id', offerId)
      .eq('profile_id', profileId);

    if (error) {
      console.error('Error deleting offer from database:', error);
      throw error;
    }
    
    console.log('Offer deleted from database successfully');
  };

  return {
    saveOffersToDatabase,
    deleteOfferFromDatabase
  };
};
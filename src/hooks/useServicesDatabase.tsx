
import { supabase } from "@/integrations/supabase/client";
import { Service } from "@/types/service";

export const useServicesDatabase = () => {
  const saveServicesToDatabase = async (profileServices: Service[], profileId: string) => {
    console.log('=== DATABASE SAVE SERVICES FLOW START ===');
    console.log('saveServicesToDatabase called with:', { profileServices: profileServices.map(s => ({ id: s.id, title: s.title })), profileId });
    
    // Get existing services from database
    const { data: existingServices, error: fetchError } = await supabase
      .from('services')
      .select('id, title')
      .eq('profile_id', profileId);

    if (fetchError) {
      console.error('Error fetching existing services:', fetchError);
      throw fetchError;
    }

    console.log('Existing services from database:', existingServices?.map(s => ({ id: s.id, title: s.title })));

    const existingServiceIds = existingServices?.map(service => service.id) || [];
    const currentServiceIds = profileServices.map((service: Service) => service.id);
    
    // Find services that need to be deleted
    const servicesToDelete = existingServiceIds.filter(id => !currentServiceIds.includes(id));
    console.log('Services to delete from database:', servicesToDelete);
    
    // Delete removed services
    if (servicesToDelete.length > 0) {
      console.log('=== DELETING SERVICES FROM DATABASE ===');
      const { error: deleteError } = await supabase
        .from('services')
        .delete()
        .in('id', servicesToDelete);

      if (deleteError) {
        console.error('Error deleting services:', deleteError);
        throw deleteError;
      } else {
        console.log('Successfully deleted services from database:', servicesToDelete);
      }
    }
    
    // Separate new services from existing ones
    const newServices = profileServices.filter((service: Service) => 
      !existingServiceIds.includes(service.id)
    );
    
    const existingServicesToUpdate = profileServices.filter((service: Service) => 
      existingServiceIds.includes(service.id)
    );

    console.log('New services to insert:', newServices.map(s => ({ id: s.id, title: s.title })));
    console.log('Existing services to update:', existingServicesToUpdate.map(s => ({ id: s.id, title: s.title })));

    // Insert new services
    if (newServices.length > 0) {
      const servicesToInsert = newServices.map((service: Service) => ({
        id: service.id, // Include the client-generated ID
        profile_id: profileId,
        title: service.title,
        description: service.description || null,
        price: service.price || null,
        currency: service.currency || 'USD',
        image_url: service.image_url || null,
        external_link: service.external_link || null,
        is_active: service.is_active !== false
      }));

      console.log('Inserting new services:', servicesToInsert);
      const { error: servicesError } = await supabase
        .from('services')
        .insert(servicesToInsert);

      if (servicesError) {
        console.error('Error inserting services:', servicesError);
        throw servicesError;
      } else {
        console.log('Successfully inserted new services');
      }
    }

    // Update existing services
    for (const service of existingServicesToUpdate) {
      console.log('Updating service:', service.id);
      const { error: updateError } = await supabase
        .from('services')
        .update({
          title: service.title,
          description: service.description || null,
          price: service.price || null,
          currency: service.currency || 'USD',
          image_url: service.image_url || null,
          external_link: service.external_link || null,
          is_active: service.is_active !== false
        })
        .eq('id', service.id);

      if (updateError) {
        console.error('Error updating service:', updateError);
        throw updateError;
      } else {
        console.log('Successfully updated service:', service.id);
      }
    }

    console.log('=== DATABASE SAVE SERVICES FLOW END ===');
    console.log('saveServicesToDatabase completed successfully');
  };

  return {
    saveServicesToDatabase
  };
};

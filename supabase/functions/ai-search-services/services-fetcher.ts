import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';
import type { Database } from '../ai-search-products/types.ts';

export class ServicesFetcher {
  private supabase;

  constructor() {
    this.supabase = createClient<Database>(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async fetchProfilesWithServices() {
    const { data: profiles, error } = await this.supabase
      .from('profiles')
      .select(`
        id,
        name,
        surname,
        bio,
        country,
        age,
        points,
        ai_summary,
        created_at,
        services (
          id,
          title,
          description,
          price,
          currency,
          is_active
        )
      `)
      .not('ai_summary', 'is', null);

    if (error) {
      console.error('Error fetching profiles with services:', error);
      throw error;
    }

    return profiles || [];
  }

  prepareServicesForAnalysis(profiles: any[]) {
    const allServices: any[] = [];
    
    profiles
      .filter(profile => profile.services && profile.services.length > 0)
      .forEach(profile => {
        const activeServices = profile.services.filter((service: any) => service.is_active);
        
        activeServices.forEach((service: any) => {
          allServices.push({
            service_id: service.id,
            service_title: service.title,
            service_description: service.description || '',
            service_price: service.price ? `${service.price} ${service.currency || 'USD'}` : 'Price not specified',
            profile_id: profile.id,
            profile_name: profile.name,
            profile_surname: profile.surname || '',
            profile_bio: profile.bio || '',
            profile_country: profile.country || 'Not specified',
            profile_age: profile.age || 'Not specified',
            profile_ai_summary: profile.ai_summary || ''
          });
        });
      });
    
    return allServices;
  }
}
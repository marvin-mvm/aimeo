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

  prepareProfilesForAnalysis(profiles: any[]) {
    return profiles
      .filter(profile => profile.services && profile.services.length > 0)
      .map(profile => {
        const activeServices = profile.services.filter((service: any) => service.is_active);
        
        const serviceSummaries = activeServices.map((service: any) => 
          `${service.title} - ${service.description || ''} (${service.price ? `${service.price} ${service.currency || 'USD'}` : 'Price not specified'})`
        );
        
        return {
          id: profile.id,
          name: profile.name,
          surname: profile.surname || '',
          bio: profile.bio || '',
          country: profile.country || 'Not specified',
          age: profile.age || 'Not specified',
          ai_summary: profile.ai_summary || '',
          service_summaries: serviceSummaries,
          content_summaries: [] // Can be populated if needed
        };
      });
  }
}
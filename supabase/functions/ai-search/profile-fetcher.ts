
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, ProfileForAnalysis } from './types.ts'

export class ProfileFetcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async fetchProfiles(): Promise<DatabaseProfile[]> {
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
        links!links_profile_id_fkey (
          id,
          url,
          title,
          content_summary
        ),
        products!products_profile_id_fkey (
          id,
          title,
          description,
          price,
          currency
        )
      `)
      .not('ai_summary', 'is', null)
      .not('ai_summary', 'eq', '');

    if (error) {
      console.error('Error fetching profiles:', error);
      throw new Error('Failed to fetch profiles');
    }

    console.log(`Found ${profiles.length} profiles with AI summaries`);
    return profiles;
  }

  prepareProfilesForAnalysis(profiles: DatabaseProfile[]): ProfileForAnalysis[] {
    return profiles.map(profile => {
      // Extract only content summaries from links (much lighter than full content analysis)
      const contentSummaries = profile.links?.slice(0, 3).map(link => 
        this.truncateText(link.content_summary || '', 100)
      ).filter(summary => summary.length > 0) || [];

      // Extract product information for search
      const productSummaries = profile.products?.slice(0, 5).map(product => {
        const productInfo = [
          product.title,
          product.description || '',
          product.price ? `${product.currency || 'USD'} ${product.price}` : ''
        ].filter(Boolean).join(' - ');
        return this.truncateText(productInfo, 150);
      }).filter(summary => summary.length > 0) || [];

      return {
        id: profile.id,
        name: profile.name,
        surname: profile.surname,
        bio: this.truncateText(profile.bio || '', 100),
        country: profile.country,
        age: profile.age,
        ai_summary: this.truncateText(profile.ai_summary || '', 200),
        content_summaries: contentSummaries,
        product_summaries: productSummaries
      };
    });
  }

  private truncateText(text: string, maxLength: number = 150): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }
}

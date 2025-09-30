import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, ProfileForAnalysis } from './types.ts'

export class OffersFetcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async fetchProfilesWithOffers(): Promise<DatabaseProfile[]> {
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
        offers (
          id,
          text,
          cover_photo_url,
          contact_link,
          is_active
        )
      `)
      .not('ai_summary', 'is', null)
      .not('ai_summary', 'eq', '');

    if (error) {
      console.error('Error fetching profiles with offers:', error);
      throw new Error('Failed to fetch profiles with offers');
    }

    // Filter to only include profiles that have active offers
    const profilesWithOffers = profiles.filter((profile: any) =>
      profile.offers && profile.offers.length > 0 && 
      profile.offers.some((offer: any) => offer.is_active !== false)
    );

    console.log(`Found ${profilesWithOffers.length} profiles with offers out of ${profiles.length} total profiles`);
    return profilesWithOffers;
  }

  prepareProfilesForAnalysis(profiles: DatabaseProfile[]): ProfileForAnalysis[] {
    return profiles.map(profile => {
      // Extract only content summaries from links (much lighter than full content analysis)
      const contentSummaries = profile.links?.slice(0, 3).map(link => 
        this.truncateText(link.content_summary || '', 100)
      ).filter(summary => summary.length > 0) || [];

      // Extract offer information for search - this is the key focus
      const offerSummaries = profile.offers?.filter(offer => offer.is_active !== false)
        .slice(0, 10).map(offer => {
          return this.truncateText(offer.text, 200);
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
        offer_summaries: offerSummaries
      };
    });
  }

  private truncateText(text: string, maxLength: number = 150): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }
}
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, ProfileForAnalysis } from './types.ts'

export class AsksFetcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async fetchProfilesWithAsks(): Promise<DatabaseProfile[]> {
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
        asks (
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
      console.error('Error fetching profiles with asks:', error);
      throw new Error('Failed to fetch profiles with asks');
    }

    // Filter to only include profiles that have active asks
    const profilesWithAsks = profiles.filter((profile: any) => 
      profile.asks && profile.asks.length > 0 && 
      profile.asks.some((ask: any) => ask.is_active !== false)
    );

    console.log(`Found ${profilesWithAsks.length} profiles with asks out of ${profiles.length} total profiles`);
    return profilesWithAsks;
  }

  prepareProfilesForAnalysis(profiles: DatabaseProfile[]): ProfileForAnalysis[] {
    return profiles.map(profile => {
      // Extract only content summaries from links (much lighter than full content analysis)
      const contentSummaries = profile.links?.slice(0, 3).map(link => 
        this.truncateText(link.content_summary || '', 100)
      ).filter(summary => summary.length > 0) || [];

      // Extract ask information for search - this is the key focus
      const askSummaries = profile.asks?.filter(ask => ask.is_active !== false)
        .slice(0, 10).map(ask => {
          return this.truncateText(ask.text, 200);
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
        ask_summaries: askSummaries
      };
    });
  }

  private truncateText(text: string, maxLength: number = 150): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }
}
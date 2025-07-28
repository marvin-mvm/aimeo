import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, MatchedAsk } from './types.ts'

export class AsksMatcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async getMatchedAsks(askIds: string[], allProfiles: DatabaseProfile[]): Promise<MatchedAsk[]> {
    if (askIds.length === 0) {
      return [];
    }

    console.log('Getting matched asks for IDs:', askIds);

    const matchedAsks: MatchedAsk[] = [];

    for (const askId of askIds) {
      // Parse ask ID to get profile ID and ask index
      const [profileId, askIndexStr] = askId.split('_');
      const askIndex = parseInt(askIndexStr);

      if (!profileId || isNaN(askIndex)) {
        console.warn('Invalid ask ID format:', askId);
        continue;
      }

      // Find the profile
      const profile = allProfiles.find(p => p.id === profileId);
      if (!profile) {
        console.warn('Profile not found for ask ID:', askId);
        continue;
      }

      // Get the specific ask
      const activeAsks = profile.asks?.filter(ask => ask.is_active !== false) || [];
      const ask = activeAsks[askIndex];
      
      if (!ask) {
        console.warn('Ask not found at index', askIndex, 'for profile', profileId);
        continue;
      }

      // Count projects and social links for this profile
      const [projectsResponse, linksResponse] = await Promise.all([
        this.supabase
          .from('projects')
          .select('id', { count: 'exact' })
          .eq('profile_id', profile.id),
        this.supabase
          .from('social_links')
          .select('id', { count: 'exact' })
          .eq('profile_id', profile.id)
      ]);

      matchedAsks.push({
        id: ask.id,
        text: ask.text,
        cover_photo_url: ask.cover_photo_url,
        contact_link: ask.contact_link,
        is_active: ask.is_active,
        profile: {
          id: profile.id,
          name: profile.name,
          surname: profile.surname,
          bio: profile.bio,
          country: profile.country,
          age: profile.age,
          points: profile.points,
          ai_summary: profile.ai_summary,
          created_at: profile.created_at,
          project_count: projectsResponse.count || 0,
          social_links_count: linksResponse.count || 0,
        }
      });
    }

    console.log(`Found ${matchedAsks.length} matched asks`);
    return matchedAsks;
  }
}
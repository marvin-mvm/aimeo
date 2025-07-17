import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, MatchedProfile } from './types.ts'

export class AsksMatcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async getMatchedProfiles(matchedIds: string[], allProfiles: DatabaseProfile[]): Promise<MatchedProfile[]> {
    if (matchedIds.length === 0) {
      console.log('No matched IDs provided, returning empty result');
      return [];
    }

    // Filter profiles that match the IDs
    const matchedProfiles = allProfiles.filter(profile => matchedIds.includes(profile.id));
    console.log(`Found ${matchedProfiles.length} matching profiles out of ${matchedIds.length} matched IDs`);

    if (matchedProfiles.length === 0) {
      console.log('No profiles match the provided IDs');
      return [];
    }

    // Convert to MatchedProfile format with proper counts
    const validProfiles: MatchedProfile[] = await Promise.all(
      matchedProfiles.map(async (profile) => {
        // Count projects and social links for this profile
        const [projectsResponse, linksResponse] = await Promise.all([
          this.supabase
            .from('projects')
            .select('id', { count: 'exact' })
            .eq('profile_id', profile.id),
          this.supabase
            .from('links')
            .select('id', { count: 'exact' })
            .eq('profile_id', profile.id)
        ]);

        // Ensure we have valid asks data
        const filteredAsks = (profile.asks || [])
          .filter(ask => ask && ask.is_active !== false)
          .map(ask => ({
            id: ask.id,
            text: ask.text || '',
            cover_photo_url: ask.cover_photo_url,
            is_active: ask.is_active === undefined ? true : ask.is_active
          }));

        console.log(`Profile ${profile.id} has ${filteredAsks.length} active asks`);

        return {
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
          asks: filteredAsks
        };
      })
    );

    return validProfiles;
  }
}
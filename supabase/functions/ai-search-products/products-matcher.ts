
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, MatchedProfile } from './types.ts'

export class ProductsMatcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async getMatchedProfiles(matchedIds: string[]) {
    if (matchedIds.length === 0) {
      return [];
    }

    console.log('Getting matched profiles for IDs:', matchedIds);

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
        products!inner (
          id,
          title,
          description,
          price,
          currency,
          image_url,
          external_link,
          is_active
        )
      `)
      .in('id', matchedIds)
      .eq('products.is_active', true);

    if (error) {
      console.error('Error fetching matched profiles with products:', error);
      throw error;
    }

    console.log('Found profiles with products:', profiles?.length || 0);

    // Count projects and social links for each profile
    const profilesWithCounts = await Promise.all((profiles || []).map(async (profile) => {
      const [projectsResult, socialLinksResult] = await Promise.all([
        this.supabase
          .from('projects')
          .select('id', { count: 'exact' })
          .eq('profile_id', profile.id),
        this.supabase
          .from('social_links')
          .select('id', { count: 'exact' })
          .eq('profile_id', profile.id)
      ]);

      return {
        ...profile,
        project_count: projectsResult.count || 0,
        social_links_count: socialLinksResult.count || 0
      };
    }));

    return profilesWithCounts;
  }
}

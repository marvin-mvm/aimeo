import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, MatchedOffer } from './types.ts'

export class OffersMatcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async getMatchedOffers(offerIds: string[], allProfiles: DatabaseProfile[]): Promise<MatchedOffer[]> {
    if (offerIds.length === 0) {
      return [];
    }

    console.log('Getting matched offers for IDs:', offerIds);

    const matchedOffers: MatchedOffer[] = [];

    for (const offerId of offerIds) {
      const [profileId, offerIndexStr] = offerId.split('_');
      const offerIndex = parseInt(offerIndexStr);

      if (!profileId || isNaN(offerIndex)) {
        console.warn('Invalid offer ID format:', offerId);
        continue;
      }

      const profile = allProfiles.find(p => p.id === profileId);
      if (!profile) {
        console.warn('Profile not found for offer ID:', offerId);
        continue;
      }

      const activeOffers = profile.offers?.filter(offer => offer.is_active !== false) || [];
      const offer = activeOffers[offerIndex];
      
      if (!offer) {
        console.warn('Offer not found at index', offerIndex, 'for profile', profileId);
        continue;
      }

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

      matchedOffers.push({
        id: offer.id,
        text: offer.text,
        cover_photo_url: offer.cover_photo_url,
        contact_link: offer.contact_link,
        is_active: offer.is_active,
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

    console.log(`Found ${matchedOffers.length} matched offers`);
    return matchedOffers;
  }
}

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

  // Helper function to validate and format UUID
  private formatUUID(id: string): string | null {
    // Remove any whitespace and common prefixes/suffixes
    let cleanId = id.trim();
    
    // Extract UUID pattern using regex - look for 32 hex characters with optional hyphens
    const uuidPattern = /([0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12})/i;
    const match = cleanId.match(uuidPattern);
    
    if (!match) {
      console.error('No valid UUID pattern found in:', id);
      return null;
    }
    
    // Get the matched UUID and remove all hyphens
    const extractedUuid = match[1].replace(/-/g, '');
    
    // Validate it's exactly 32 hex characters
    if (extractedUuid.length !== 32 || !/^[0-9a-f]+$/i.test(extractedUuid)) {
      console.error('Invalid UUID format after extraction:', id, 'extracted:', extractedUuid, 'length:', extractedUuid.length);
      return null;
    }
    
    // Format as proper UUID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
    return `${extractedUuid.slice(0, 8)}-${extractedUuid.slice(8, 12)}-${extractedUuid.slice(12, 16)}-${extractedUuid.slice(16, 20)}-${extractedUuid.slice(20, 32)}`;
  }

  async getMatchedProducts(matchedProductIds: string[]) {
    if (!matchedProductIds || matchedProductIds.length === 0) {
      return [];
    }

    console.log('Getting matched products for IDs:', matchedProductIds);

    // Format all UUIDs properly and filter out invalid ones
    const formattedIds = matchedProductIds
      .map(id => this.formatUUID(id))
      .filter(id => id !== null);
    console.log('Original IDs:', matchedProductIds);
    console.log('Formatted UUIDs:', formattedIds);
    
    if (formattedIds.length === 0) {
      console.log('No valid UUIDs found after formatting');
      return [];
    }

    const { data: products, error } = await this.supabase
      .from('products')
      .select(`
        id,
        title,
        description,
        price,
        currency,
        image_url,
        external_link,
        is_active,
        profile_id,
        profiles!inner (
          id,
          name,
          surname,
          bio,
          country,
          age,
          points,
          ai_summary,
          created_at
        )
      `)
      .in('id', formattedIds)
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching matched products:', error);
      throw error;
    }

    console.log('Found products:', products?.length || 0);

    // Count projects and social links for each profile
    const productsWithCounts = await Promise.all((products || []).map(async (product: any) => {
      const [projectsResult, socialLinksResult] = await Promise.all([
        this.supabase
          .from('projects')
          .select('id', { count: 'exact' })
          .eq('profile_id', product.profile_id),
        this.supabase
          .from('social_links')
          .select('id', { count: 'exact' })
          .eq('profile_id', product.profile_id)
      ]);

      return {
        ...product,
        profile: {
          ...product.profiles,
          project_count: projectsResult.count || 0,
          social_links_count: socialLinksResult.count || 0
        }
      };
    }));

    return productsWithCounts;
  }
}

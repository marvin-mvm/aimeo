
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { DatabaseProfile, ProfileForAnalysis } from './types.ts'

export class ProductsFetcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async fetchProfilesWithProducts(): Promise<DatabaseProfile[]> {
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
        products!fk_products_profile (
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
      .not('ai_summary', 'is', null)
      .not('ai_summary', 'eq', '');

    if (error) {
      console.error('Error fetching profiles with products:', error);
      throw new Error('Failed to fetch profiles with products');
    }

    // Filter to only include profiles that have active products
    const profilesWithProducts = profiles.filter((profile: any) =>
      profile.products && profile.products.length > 0
    );

    console.log(`Found ${profilesWithProducts.length} profiles with products out of ${profiles.length} total profiles`);
    return profilesWithProducts;
  }

  prepareProductsForAnalysis(profiles: DatabaseProfile[]) {
    const allProducts: any[] = [];
    
    profiles
      .filter(profile => profile.products && profile.products.length > 0)
      .forEach(profile => {
        const activeProducts = profile.products?.filter((product: any) => product.is_active) || [];
        
        activeProducts.forEach((product: any) => {
          allProducts.push({
            product_id: product.id,
            product_title: product.title,
            product_description: product.description || '',
            product_price: product.price ? `${product.price} ${product.currency || 'USD'}` : 'Price not specified',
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
    
    return allProducts;
  }

  private truncateText(text: string, maxLength: number = 150): string {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  }
}

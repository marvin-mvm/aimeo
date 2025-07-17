
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { LinkData, ProjectData } from './types.ts'

export class DataFetcher {
  private supabase: any;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async fetchAnalyzedLinks(profileId: string): Promise<LinkData[]> {
    const { data: links } = await this.supabase
      .from('links')
      .select('url, title, description, content_analysis, content_summary')
      .eq('profile_id', profileId)
      .eq('scraping_status', 'completed')
      .not('content_analysis', 'is', null);

    console.log(`Found ${links?.length || 0} analyzed links for persona generation`);
    return links || [];
  }

  async fetchProjects(profileId: string): Promise<ProjectData[]> {
    const { data: projects } = await this.supabase
      .from('projects')
      .select('title, description, image_url')
      .eq('profile_id', profileId);

    return projects || [];
  }

  async fetchProducts(profileId: string): Promise<any[]> {
    const { data: products } = await this.supabase
      .from('products')
      .select('title, description, price, currency, external_link, image_url, is_active')
      .eq('profile_id', profileId)
      .eq('is_active', true);

    return products || [];
  }

  async fetchOffers(profileId: string): Promise<any[]> {
    const { data: offers } = await this.supabase
      .from('offers')
      .select('text, cover_photo_url, is_active')
      .eq('profile_id', profileId)
      .eq('is_active', true);

    return offers || [];
  }

  async fetchAsks(profileId: string): Promise<any[]> {
    const { data: asks } = await this.supabase
      .from('asks')
      .select('text, cover_photo_url, is_active')
      .eq('profile_id', profileId)
      .eq('is_active', true);

    return asks || [];
  }

  async fetchServices(profileId: string): Promise<any[]> {
    const { data: services } = await this.supabase
      .from('services')
      .select('title, description, price, currency, external_link, image_url, is_active')
      .eq('profile_id', profileId)
      .eq('is_active', true);

    return services || [];
  }

  async fetchSocialLinks(profileId: string): Promise<any[]> {
    const { data: socialLinks } = await this.supabase
      .from('social_links')
      .select('platform, url, verification_status')
      .eq('profile_id', profileId);

    return socialLinks || [];
  }

  async fetchWorkPlatformLinks(profileId: string): Promise<any[]> {
    const { data: workLinks } = await this.supabase
      .from('work_platform_links')
      .select('platform, url, title')
      .eq('profile_id', profileId);

    return workLinks || [];
  }

  async updateProfileSummary(profileId: string, aiSummary: string): Promise<void> {
    const { error: updateError } = await this.supabase
      .from('profiles')
      .update({
        ai_summary: aiSummary,
        updated_at: new Date().toISOString()
      })
      .eq('id', profileId);

    if (updateError) {
      console.error('Failed to update profile:', updateError);
      throw new Error('Failed to save AI summary');
    }
  }

  async saveMarkdownToDatabase(profileId: string, markdownContent: string, sourcesAnalyzed: number) {
    // First, check if markdown already exists for this profile
    const { data: existingMarkdown } = await this.supabase
      .from('profile_markdown')
      .select('id')
      .eq('profile_id', profileId)
      .single()

    if (existingMarkdown) {
      // Update existing markdown
      const { error } = await this.supabase
        .from('profile_markdown')
        .update({
          markdown_content: markdownContent,
          character_count: markdownContent.length,
          sources_analyzed: sourcesAnalyzed,
          updated_at: new Date().toISOString()
        })
        .eq('id', existingMarkdown.id)

      if (error) {
        throw error
      }
    } else {
      // Create new markdown record
      const { error } = await this.supabase
        .from('profile_markdown')
        .insert({
          profile_id: profileId,
          markdown_content: markdownContent,
          character_count: markdownContent.length,
          sources_analyzed: sourcesAnalyzed
        })

      if (error) {
        throw error
      }
    }
  }
}

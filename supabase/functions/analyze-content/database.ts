
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2'

export function createSupabaseClient() {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );
}

export async function updateLinkToProcessing(supabase: any, linkId: string) {
  console.log(`Updating link ${linkId} status to processing`);
  
  const { error } = await supabase
    .from('links')
    .update({ 
      scraping_status: 'processing',
      updated_at: new Date().toISOString()
    })
    .eq('id', linkId);

  if (error) {
    console.error('Error updating link to processing:', error);
    throw error;
  }
}

export async function updateLinkToFailed(supabase: any, linkId: string, errorMessage: string) {
  console.log(`Updating link ${linkId} status to failed: ${errorMessage}`);
  
  const { error } = await supabase
    .from('links')
    .update({ 
      scraping_status: 'failed',
      error_message: errorMessage,
      updated_at: new Date().toISOString()
    })
    .eq('id', linkId);

  if (error) {
    console.error('Error updating link to failed:', error);
    throw error;
  }
}

export async function updateLinkWithAnalysis(
  supabase: any, 
  linkId: string, 
  scrapedContent: string, 
  contentAnalysis: any, 
  contentSummary: string,
  profileId: string
) {
  console.log(`Updating link ${linkId} with analysis results`);
  
  const scrapedAt = new Date().toISOString();
  
  const { error } = await supabase
    .from('links')
    .update({
      scraped_content: scrapedContent,
      content_analysis: contentAnalysis,
      content_summary: contentSummary,
      scraping_status: 'completed',
      scraped_at: scrapedAt,
      updated_at: scrapedAt,
      error_message: null
    })
    .eq('id', linkId);

  if (error) {
    console.error('Error updating link with analysis:', error);
    return { success: false, error: error.message };
  }

  console.log(`Successfully updated link ${linkId} with analysis results`);
  return { success: true };
}

export class DatabaseService {
  private supabase;

  constructor() {
    this.supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );
  }

  async updateLinkStatus(linkId: string, status: 'processing' | 'completed' | 'failed', errorMessage?: string) {
    console.log(`Updating link ${linkId} status to ${status}`);
    
    const updateData: any = { 
      scraping_status: status,
      updated_at: new Date().toISOString()
    };
    
    if (errorMessage) {
      updateData.error_message = errorMessage;
    }
    
    const { error } = await this.supabase
      .from('links')
      .update(updateData)
      .eq('id', linkId);

    if (error) {
      console.error('Error updating link status:', error);
      throw error;
    }
  }

  async saveAnalyzedContent(linkId: string, scrapedContent: string, contentAnalysis: any) {
    console.log(`Saving analyzed content for link ${linkId}`);
    
    const scrapedAt = new Date().toISOString();
    
    const { error } = await this.supabase
      .from('links')
      .update({
        scraped_content: scrapedContent,
        content_analysis: contentAnalysis,
        scraping_status: 'completed',
        scraped_at: scrapedAt,
        updated_at: scrapedAt,
        error_message: null // Clear any previous error messages
      })
      .eq('id', linkId);

    if (error) {
      console.error('Error saving analyzed content:', error);
      throw error;
    }

    console.log(`Successfully saved analyzed content for link ${linkId} with scraped_at: ${scrapedAt}`);
  }

  async getProfileLinks(profileId: string) {
    const { data, error } = await this.supabase
      .from('links')
      .select('*')
      .eq('profile_id', profileId);

    if (error) {
      console.error('Error fetching profile links:', error);
      throw error;
    }

    return data || [];
  }

  async getProfile(profileId: string) {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', profileId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
      throw error;
    }

    return data;
  }
}

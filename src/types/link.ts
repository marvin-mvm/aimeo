
export interface Link {
  id: string;
  url: string;
  title?: string;
  description?: string;
  scraped_content?: string;
  content_analysis?: any;
  content_summary?: string;
  scraped_at?: string;
  scraping_status?: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string;
}

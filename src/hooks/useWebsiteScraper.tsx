
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface ScrapedData {
  title: string;
  description: string;
  content: string;
  url: string;
}

export const useWebsiteScraper = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [scrapedData, setScrapedData] = useState<ScrapedData | null>(null);
  const { toast } = useToast();

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const scrapeWebsite = async (url: string): Promise<ScrapedData | null> => {
    if (!url.trim()) {
      toast({
        title: "Error",
        description: "Please enter a URL",
        variant: "destructive"
      });
      return null;
    }

    if (!validateUrl(url)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (e.g., https://example.com)",
        variant: "destructive"
      });
      return null;
    }

    setIsLoading(true);

    try {
      console.log('Scraping website:', url);
      
      const { data, error } = await supabase.functions.invoke('scrape-website', {
        body: { url }
      });

      if (error) {
        console.error('Scraping error:', error);
        throw new Error(error.message || 'Failed to scrape website');
      }

      if (!data || !data.success) {
        throw new Error(data?.error || 'Failed to scrape website content');
      }

      const scraped: ScrapedData = {
        title: data.title || 'Untitled',
        description: data.description || '',
        content: data.content || '',
        url: url
      };

      setScrapedData(scraped);
      
      toast({
        title: "Success!",
        description: "Website content scraped successfully",
      });

      return scraped;

    } catch (error: any) {
      console.error('Error scraping website:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to scrape website. Please try again.",
        variant: "destructive"
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    scrapedData,
    scrapeWebsite,
    setScrapedData
  };
};

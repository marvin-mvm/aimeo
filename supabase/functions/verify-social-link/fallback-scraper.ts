
import type { ScrapedData, ProfileData } from './types.ts';

export class FallbackScraper {
  
  async scrapeFacebookProfile(url: string, verificationCode: string): Promise<ScrapedData> {
    console.log('Using fallback scraper for:', url);
    
    try {
      // Attempt to scrape using a different approach or service
      const response = await this.basicFetch(url);
      
      if (!response.success) {
        throw new Error(response.error || 'Fallback scraping failed');
      }

      const content = response.content || '';
      const isVerified = content.toLowerCase().includes(verificationCode.toLowerCase());
      
      const profileData: ProfileData = {
        name: this.extractName(content),
        location: this.extractLocation(content),
      };

      return {
        isVerified,
        scrapedContent: content,
        profileData
      };

    } catch (error) {
      console.error('Fallback scraper error:', error);
      
      // Return a structured response even when scraping fails
      return {
        isVerified: false,
        scrapedContent: `FALLBACK_ERROR: ${(error as any)?.message || 'Unknown error'}`,
        profileData: { name: null, location: null }
      };
    }
  }

  private async basicFetch(url: string): Promise<{success: boolean, content?: string, error?: string}> {
    try {
      console.log('Attempting basic fetch for:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; VerificationBot/1.0)',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate',
          'Connection': 'keep-alive',
        }
      });

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}: ${response.statusText}`
        };
      }

      const content = await response.text();
      console.log(`Basic fetch successful, content length: ${content.length}`);
      
      return {
        success: true,
        content: content.substring(0, 10000) // Limit content size
      };

    } catch (error) {
      console.error('Basic fetch error:', error);
      return {
        success: false,
        error: (error as any)?.message || 'Unknown error'
      };
    }
  }

  private extractName(content: string): string | null {
    const namePatterns = [
      /<title>([^<]+) \| Facebook<\/title>/i,
      /"name":"([^"]+)"/i,
      /name[:\s]+([A-Za-z\s]+)/i,
    ];
    
    for (const pattern of namePatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        return match[1].trim().substring(0, 100);
      }
    }
    
    return null;
  }

  private extractLocation(content: string): string | null {
    const locationPatterns = [
      /"location":"([^"]+)"/i,
      /lives in ([A-Za-z\s,]+)/i,
      /from ([A-Za-z\s,]+)/i,
    ];
    
    for (const pattern of locationPatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        return match[1].trim().substring(0, 100);
      }
    }
    
    return null;
  }
}

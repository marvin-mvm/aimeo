
import { BrowserlessService } from './browserless.ts';
import { FallbackScraper } from './fallback-scraper.ts';
import { extractName, extractLocation } from './utils.ts';
import type { ScrapedData, ProfileData } from './types.ts';

export async function scrapeFacebookProfile(url: string, verificationCode: string): Promise<ScrapedData> {
  console.log(`Starting Facebook profile scraping for: ${url}`);
  
  try {
    // Try Browserless first
    const browserlessService = new BrowserlessService();
    const browserlessResult = await browserlessService.scrapeContent(url, verificationCode);
    
    if (browserlessResult.success && browserlessResult.data) {
      console.log('Browserless scraping successful');
      return processBrowserlessData(browserlessResult.data, verificationCode);
    } else {
      console.warn('Browserless scraping failed:', browserlessResult.error);
      
      // Log account info for debugging
      const accountInfo = await browserlessService.getAccountInfo();
      if (accountInfo.success) {
        console.log('Browserless account status:', accountInfo.data);
      }
      
      // Fall back to alternative scraping method
      console.log('Attempting fallback scraping method...');
      const fallbackScraper = new FallbackScraper();
      const fallbackResult = await fallbackScraper.scrapeFacebookProfile(url, verificationCode);
      
      if (fallbackResult.isVerified || fallbackResult.scrapedContent.length > 50) {
        console.log('Fallback scraping provided results');
        return fallbackResult;
      }
      
      // If both methods fail, throw the original Browserless error
      throw new Error(browserlessResult.error || 'All scraping methods failed');
    }
    
  } catch (error) {
    console.error('Error in scrapeFacebookProfile:', error);
    
    // Return a structured error response
    return {
      isVerified: false,
      scrapedContent: `SCRAPING_ERROR: ${(error as any)?.message || 'Unknown error'}`,
      profileData: { name: null, location: null }
    };
  }
}

function processBrowserlessData(data: any, verificationCode: string): ScrapedData {
  console.log('Processing Browserless data...');
  
  let scrapedContent = '';
  
  if (data && Array.isArray(data)) {
    for (const element of data) {
      if (element.text) {
        scrapedContent += element.text + ' ';
      }
      if (element.html) {
        scrapedContent += element.html + ' ';
      }
    }
  } else if (typeof data === 'string') {
    scrapedContent = data;
  } else if (data && typeof data === 'object') {
    // Handle different response formats
    if (data.content) {
      scrapedContent = data.content;
    } else if (data.text) {
      scrapedContent = data.text;
    } else {
      scrapedContent = JSON.stringify(data);
    }
  }

  console.log(`Extracted content length: ${scrapedContent.length}`);
  console.log(`Content preview: ${scrapedContent.substring(0, 200)}...`);
  
  const isVerified = scrapedContent.toLowerCase().includes(verificationCode.toLowerCase());
  console.log(`Verification code "${verificationCode}" found: ${isVerified}`);
  
  const profileData: ProfileData = {
    name: extractName(scrapedContent),
    location: extractLocation(scrapedContent),
  };

  return {
    isVerified,
    scrapedContent: scrapedContent.substring(0, 5000), // Limit content size for storage
    profileData
  };
}

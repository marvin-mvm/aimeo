
import { extractName, extractLocation } from './utils.ts';
import type { ScrapedData, ProfileData } from './types.ts';

export async function scrapeFacebookProfile(url: string, verificationCode: string): Promise<ScrapedData> {
  const browserlessToken = Deno.env.get('BROWSERLESS_API_TOKEN');
  
  if (!browserlessToken) {
    throw new Error('Browserless API token not configured');
  }

  const scrapeResponse = await fetch('https://chrome.browserless.io/content?token=' + browserlessToken, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: url,
      elements: [
        {
          selector: '[data-overviewsection="contact_basic_info"]',
          timeout: 10000
        },
        {
          selector: '[data-overviewsection="bio"]',
          timeout: 10000
        },
        {
          selector: '#intro_container_id',
          timeout: 10000
        }
      ]
    })
  });

  if (!scrapeResponse.ok) {
    throw new Error(`Browserless API error: ${scrapeResponse.status}`);
  }

  const scrapeData = await scrapeResponse.json();
  console.log('Scrape response:', JSON.stringify(scrapeData, null, 2));

  let scrapedContent = '';
  if (scrapeData && Array.isArray(scrapeData)) {
    for (const element of scrapeData) {
      if (element.text) {
        scrapedContent += element.text + ' ';
      }
    }
  }

  const isVerified = scrapedContent.toLowerCase().includes(verificationCode.toLowerCase());
  
  const profileData: ProfileData = {
    name: extractName(scrapedContent),
    location: extractLocation(scrapedContent),
  };

  return {
    isVerified,
    scrapedContent,
    profileData
  };
}

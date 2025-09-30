
export interface BrowserlessConfig {
  token: string;
  baseUrl: string;
  timeout: number;
}

export interface BrowserlessResponse {
  success: boolean;
  data?: any;
  error?: string;
  statusCode?: number;
}

export class BrowserlessService {
  private config: BrowserlessConfig;

  constructor() {
    const token = Deno.env.get('BROWSERLESS_API_TOKEN');
    if (!token) {
      throw new Error('BROWSERLESS_API_TOKEN environment variable is required');
    }

    this.config = {
      token,
      baseUrl: 'https://chrome.browserless.io',
      timeout: 30000
    };
  }

  async validateToken(): Promise<boolean> {
    try {
      console.log('Validating Browserless API token...');
      
      const response = await fetch(`${this.config.baseUrl}/pressure?token=${this.config.token}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      console.log(`Token validation response status: ${response.status}`);
      
      if (response.status === 401) {
        console.error('Browserless API token is invalid or expired');
        return false;
      }
      
      if (response.status === 403) {
        console.error('Browserless API token has insufficient permissions');
        return false;
      }

      return response.ok;
    } catch (error) {
      console.error('Error validating Browserless token:', error);
      return false;
    }
  }

  async scrapeContent(url: string, verificationCode: string): Promise<BrowserlessResponse> {
    try {
      console.log(`Starting Browserless scrape for URL: ${url}`);
      
      // First validate the token
      const isTokenValid = await this.validateToken();
      if (!isTokenValid) {
        return {
          success: false,
          error: 'Browserless API token is invalid or has insufficient permissions',
          statusCode: 403
        };
      }

      const requestBody = {
        url: url,
        options: {
          waitUntil: 'networkidle0',
          timeout: this.config.timeout
        },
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
          },
          {
            selector: '[role="main"]',
            timeout: 5000
          },
          {
            selector: '[data-pagelet="ProfileTimeline"]',
            timeout: 5000
          }
        ]
      };

      console.log('Browserless request body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(`${this.config.baseUrl}/content?token=${this.config.token}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        body: JSON.stringify(requestBody)
      });

      console.log(`Browserless API response status: ${response.status}`);
      
      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        console.error(`Browserless API error ${response.status}:`, errorText);
        
        return {
          success: false,
          error: `Browserless API error: ${response.status} - ${errorText}`,
          statusCode: response.status
        };
      }

      const responseData = await response.json();
      console.log('Browserless API response data:', JSON.stringify(responseData, null, 2));

      return {
        success: true,
        data: responseData
      };

    } catch (error) {
      console.error('Browserless scraping error:', error);
      return {
        success: false,
        error: `Network error: ${(error as any)?.message || 'Unknown error'}`,
        statusCode: 500
      };
    }
  }

  async getAccountInfo(): Promise<BrowserlessResponse> {
    try {
      console.log('Fetching Browserless account information...');
      
      const response = await fetch(`${this.config.baseUrl}/pressure?token=${this.config.token}`, {
        method: 'GET'
      });

      if (!response.ok) {
        return {
          success: false,
          error: `Failed to fetch account info: ${response.status}`,
          statusCode: response.status
        };
      }

      const data = await response.json();
      console.log('Browserless account info:', data);
      
      return {
        success: true,
        data
      };
    } catch (error) {
      console.error('Error fetching account info:', error);
      return {
        success: false,
        error: (error as any)?.message || 'Unknown error'
      };
    }
  }
}

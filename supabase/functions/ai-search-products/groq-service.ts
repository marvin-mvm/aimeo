
export class GroqService {
  private apiKey: string;
  private baseUrl = 'https://api.groq.com/openai/v1/chat/completions';

  constructor() {
    this.apiKey = Deno.env.get('GROQ_API_KEY') ?? '';
    if (!this.apiKey) {
      throw new Error('GROQ_API_KEY environment variable is required');
    }
  }

  async findRelevantProducts(query: string, products: any[]): Promise<string[]> {
    console.log('=== GROQ SERVICE DEBUG ===');
    console.log('API Key present:', !!this.apiKey);
    console.log('Products count:', products.length);
    console.log('Query:', query);

    if (products.length === 0) {
      console.log('No products to analyze, returning empty array');
      return [];
    }

    const prompt = `You are an AI assistant that helps match user queries to relevant products offered by professionals. 

User query: "${query}"

Available products:
${products.map((product, index) => `${index + 1}. Product ID: ${product.product_id}
Title: ${product.product_title}
Description: ${product.product_description}
Price: ${product.product_price}
Seller: ${product.profile_name} ${product.profile_surname}
Seller Bio: ${product.profile_bio}
Seller Country: ${product.profile_country}
Seller Summary: ${product.profile_ai_summary}
`).join('\n')}

Instructions:
1. Analyze the user query and find individual products that best match what the user is looking for
2. Consider product titles, descriptions, pricing, and seller backgrounds
3. Return ONLY the product IDs that are most relevant to the query
4. Return a maximum of 10 product IDs
5. If no products match well, return an empty list
6. Your response must be a JSON array of product ID strings only, no other text

Example: ["product-uuid1", "product-uuid2", "product-uuid3"]`;

    const requestBody = {
      model: 'openai/gpt-oss-120b',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.1,
      max_tokens: 500,
    };

    console.log('Groq request body:', JSON.stringify(requestBody, null, 2));

    return await this.makeRequestWithRetry(requestBody);
  }

  private async makeRequestWithRetry(requestBody: any, maxRetries: number = 3): Promise<string[]> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(this.baseUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });

        console.log('Groq response status:', response.status);
        console.log('Groq response headers:', Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
          const errorText = await response.text();
          console.error('Groq API error response:', errorText);
          
          // Check if it's a rate limit error
          if (response.status === 429 && attempt < maxRetries) {
            const waitTime = Math.pow(2, attempt) * 1000; // Exponential backoff
            console.log(`Rate limit hit, waiting ${waitTime}ms before retry ${attempt + 1}/${maxRetries}`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
          
          throw new Error(`Groq API error: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('Groq response data:', JSON.stringify(data, null, 2));
        
        const message = data.choices?.[0]?.message;
        let content = message?.content || '';
        
        // Check reasoning field if content is empty
        if (!content || content.trim() === '') {
          console.log('Content field empty, checking reasoning field');
          content = message?.reasoning || '';
        }
        
        if (!content) {
          console.error('No content in Groq response');
          return [];
        }

        // Extract JSON array from the response
        const jsonMatch = content.match(/\[[\s\S]*?\]/);
        if (!jsonMatch) {
          console.error('No JSON array found in Groq response:', content);
          return [];
        }

        const matchedIds = JSON.parse(jsonMatch[0]);
        console.log('Groq matched product IDs:', matchedIds);
        
        return Array.isArray(matchedIds) ? matchedIds : [];
      } catch (error) {
        console.error(`Error calling Groq API (attempt ${attempt}/${maxRetries}):`, error);
        
        if (attempt === maxRetries) {
          console.error('All retry attempts failed, returning empty array');
          return [];
        }
        
        // Wait before retrying
        const waitTime = Math.pow(2, attempt) * 1000;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
    
    return [];
  }
}

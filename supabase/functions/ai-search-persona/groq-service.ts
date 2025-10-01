
export class GroqService {
  private apiKey: string;
  private baseUrl = 'https://api.groq.com/openai/v1/chat/completions';

  constructor() {
    this.apiKey = Deno.env.get('GROQ_API_KEY') ?? '';
    if (!this.apiKey) {
      throw new Error('GROQ_API_KEY environment variable is required');
    }
  }

  async findRelevantProfiles(query: string, profiles: any[]): Promise<string[]> {
    console.log('=== GROQ SERVICE DEBUG ===');
    console.log('API Key present:', !!this.apiKey);
    console.log('Profiles count:', profiles.length);
    console.log('Query:', query);

    if (profiles.length === 0) {
      console.log('No profiles to analyze, returning empty array');
      return [];
    }

    const prompt = `You are an AI assistant helping to match user queries with professional personas/profiles.

QUERY: "${query}"

PROFILES TO ANALYZE:
${profiles.slice(0, 20).map(p => `ID: ${p.id}
Name: ${p.name} ${p.surname || ''}
Bio: ${p.bio}
Country: ${p.country || 'Not specified'}
Age: ${p.age || 'Not specified'}
AI Summary: ${p.ai_summary}
Content Summaries: ${p.content_summaries.join('; ')}
---`).join('\n')}

Based on the query, identify which profiles are most relevant. Focus on:
- Professional skills and expertise
- Background and experience
- Geographic relevance if mentioned
- Industry or domain expertise
- Personal attributes if relevant

Return ONLY a JSON array of profile IDs that match the query, ordered by relevance (most relevant first).
Maximum 3 results. ONLY include profiles that are highly relevant - if no profiles match well, return an empty array.

Example response format: ["id1", "id2", "id3"]`;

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
        console.log('Groq matched profile IDs:', matchedIds);
        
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

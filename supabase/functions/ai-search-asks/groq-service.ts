import { ProfileForAnalysis } from './types.ts'

export class GroqService {
  private apiKey: string;
  private baseUrl = 'https://api.groq.com/openai/v1/chat/completions';

  constructor() {
    this.apiKey = Deno.env.get('GROQ_API_KEY') ?? '';
    if (!this.apiKey) {
      throw new Error('GROQ_API_KEY is not set');
    }
  }

  async findRelevantAsks(query: string, profiles: ProfileForAnalysis[]): Promise<string[]> {
    console.log(`Analyzing ${profiles.length} profiles for query: "${query}"`);
    
    if (profiles.length === 0) {
      console.log('No profiles to analyze');
      return [];
    }

    // Create a comprehensive prompt for ask-focused search that returns individual ask IDs
    const allAsks = profiles.flatMap(profile => 
      profile.ask_summaries.map((askText, index) => ({
        profile_id: profile.id,
        ask_index: index,
        ask_text: askText,
        profile_name: `${profile.name} ${profile.surname || ''}`.trim(),
        profile_country: profile.country,
        profile_bio: profile.bio
      }))
    );

    if (allAsks.length === 0) {
      console.log('No asks found in profiles');
      return [];
    }

    const asksData = allAsks.map((ask, globalIndex) => {
      return `Ask ${globalIndex + 1}:
ID: ${ask.profile_id}_${ask.ask_index}
Text: ${ask.ask_text}
Posted by: ${ask.profile_name}${ask.profile_country ? ` (${ask.profile_country})` : ''}`;
    }).join('\n\n');

const prompt = `You are a professional matching system. Analyze these individual asks and find the ones that best match the search query.

Search Query: "${query}"

Available Asks:
${asksData}

Instructions:
1. Focus EXCLUSIVELY on the "Text" field of each ask - this is what people are actively looking for or need help with
2. Match asks based on their content relevance to the query
3. Return the ask IDs that are most relevant to the query
4. ONLY include asks that are highly relevant - if no asks match well, return an empty array
5. Maximum 5 ask IDs

CRITICAL: Return ONLY a JSON array of ask IDs, with no explanations before or after. Your entire response must be a valid JSON array.
Example valid response: ["profile1_0", "profile2_1", "profile3_0"]
Example empty response: []

DO NOT add any explanatory text before or after the JSON array.`;

    try {
      console.log('Sending request to Groq API...');
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.1,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Groq API error response:', errorText);
        
        // Check if it's a rate limit error and return empty results gracefully
        if (response.status === 429) {
          console.log('Rate limit hit, returning empty results');
          return [];
        }
        
        throw new Error(`Groq API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Groq API response received');
      
      const message = data.choices?.[0]?.message;
      let content = message?.content || '';
      
      // Check reasoning field if content is empty
      if (!content || content.trim() === '') {
        console.log('Content field empty, checking reasoning field');
        content = message?.reasoning || '';
      }
      
      if (!content) {
        console.error('No content in Groq response:', data);
        return [];
      }

      console.log('Raw Groq response:', content);

      // Parse the JSON response
      try {
        // Extract only JSON array part if there's explanatory text
        const jsonMatch = content.match(/\[\s*(?:"[^"]*"\s*,?\s*)*\]/);
        const jsonContent = jsonMatch ? jsonMatch[0] : content.trim();
        
        console.log('Extracted JSON content:', jsonContent);
        const askIds = JSON.parse(jsonContent);
        console.log('Parsed ask IDs from Groq:', askIds);
        
        if (!Array.isArray(askIds)) {
          console.error('Groq response is not an array:', askIds);
          return [];
        }

        // Filter to only valid ask IDs
        const validIds = askIds.filter(id => 
          typeof id === 'string' && allAsks.some((_, index) => `${allAsks[index].profile_id}_${allAsks[index].ask_index}` === id)
        ).slice(0, 5);
        
        console.log('Valid ask IDs after filtering:', validIds);
        return validIds;
      } catch (parseError) {
        console.error('Failed to parse Groq JSON response:', parseError);
        console.error('Content that failed to parse:', content);
        return [];
      }
    } catch (error) {
      console.error('Error calling Groq API:', error);
      throw error;
    }
  }
}
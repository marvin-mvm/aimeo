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

  async findRelevantProfiles(query: string, profiles: ProfileForAnalysis[]): Promise<string[]> {
    console.log(`Analyzing ${profiles.length} profiles for query: "${query}"`);
    
    if (profiles.length === 0) {
      console.log('No profiles to analyze');
      return [];
    }

    // Create a comprehensive prompt for ask-focused search
    const profilesData = profiles.map(profile => {
      const profileInfo = [
        `ID: ${profile.id}`,
        `Name: ${profile.name} ${profile.surname || ''}`.trim(),
        profile.ask_summaries.length > 0 ? `Asks: ${profile.ask_summaries.join('; ')}` : 'Asks: None',
        profile.bio ? `Bio: ${profile.bio}` : '',
        profile.country ? `Country: ${profile.country}` : '',
        profile.ai_summary ? `AI Summary: ${profile.ai_summary}` : '',
        profile.content_summaries.length > 0 ? `Content: ${profile.content_summaries.slice(0, 2).join('; ')}` : ''
      ].filter(Boolean).join('\n');
      
      return `Profile ${profile.id}:\n${profileInfo}`;
    }).join('\n\n');

const prompt = `You are a professional matching system. Analyze these profiles and find the ones that best match the search query focusing on their ASKS.

Search Query: "${query}"

Profiles:
${profilesData}

Instructions:
1. Focus EXCLUSIVELY on the "Asks" section of each profile - this is what they're actively looking for or need help with
2. IGNORE bio, AI summary, name, country, and all other profile information unless the search query EXPLICITLY mentions them
3. When searching for a person's name, ONLY match profiles where that person's name appears in the "Asks" text itself
4. Return the profile IDs that have asks most relevant to the query
5. ONLY include profiles that are highly relevant - if no profiles match well, return an empty array
6. Maximum 3 profile IDs

CRITICAL: Return ONLY a JSON array of profile IDs, with no explanations before or after. Your entire response must be a valid JSON array.
Example valid response: ["id1", "id2", "id3"]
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
          model: 'llama3-70b-8192',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: 0.1,
          max_tokens: 150,
        }),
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
      
      const content = data.choices?.[0]?.message?.content;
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
        const profileIds = JSON.parse(jsonContent);
        console.log('Parsed profile IDs from Groq:', profileIds);
        
        if (!Array.isArray(profileIds)) {
          console.error('Groq response is not an array:', profileIds);
          return [];
        }

        // Filter to only valid profile IDs that exist in our profiles
        const validIds = profileIds.filter(id => 
          typeof id === 'string' && profiles.some(p => p.id === id)
        ).slice(0, 3);
        
        console.log('Valid profile IDs after filtering:', validIds);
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
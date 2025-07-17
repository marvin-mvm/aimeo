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

    // Create a comprehensive prompt for offer-focused search
    const profilesData = profiles.map(profile => {
      const profileInfo = [
        `ID: ${profile.id}`,
        `Name: ${profile.name} ${profile.surname || ''}`.trim(),
        profile.bio ? `Bio: ${profile.bio}` : '',
        profile.country ? `Country: ${profile.country}` : '',
        profile.ai_summary ? `AI Summary: ${profile.ai_summary}` : '',
        profile.offer_summaries.length > 0 ? `Offers: ${profile.offer_summaries.join('; ')}` : '',
        profile.content_summaries.length > 0 ? `Content: ${profile.content_summaries.slice(0, 2).join('; ')}` : ''
      ].filter(Boolean).join('\n');
      
      return `Profile ${profile.id}:\n${profileInfo}`;
    }).join('\n\n');

    const prompt = `You are a professional matching system. Analyze these profiles and find the ones that best match the search query focusing on their OFFERS.

Search Query: "${query}"

Profiles:
${profilesData}

Instructions:
1. Focus primarily on the "Offers" section of each profile - this is what they're actively providing or helping with
2. Also consider their bio, AI summary, and content if it relates to what they're offering
3. Look for semantic matches, not just exact keyword matches
4. Consider related skills, services, and offerings that would match the query
5. Return the profile IDs that are most relevant, ordered by relevance (most relevant first)
6. ONLY include profiles that are highly relevant - if no profiles match well, return an empty array
7. Maximum 3 profile IDs

Return ONLY a JSON array of profile IDs, nothing else. Example: ["id1", "id2", "id3"]`;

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
        const profileIds = JSON.parse(content.trim());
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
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

  async findRelevantOffers(query: string, profiles: ProfileForAnalysis[]): Promise<string[]> {
    console.log(`Analyzing ${profiles.length} profiles for query: "${query}"`);
    
    if (profiles.length === 0) {
      console.log('No profiles to analyze');
      return [];
    }

    // Create a comprehensive prompt for offer-focused search that returns individual offer IDs
    const allOffers = profiles.flatMap(profile => 
      profile.offer_summaries.map((offerText, index) => ({
        profile_id: profile.id,
        offer_index: index,
        offer_text: offerText,
        profile_name: `${profile.name} ${profile.surname || ''}`.trim(),
        profile_country: profile.country,
        profile_bio: profile.bio
      }))
    );

    if (allOffers.length === 0) {
      console.log('No offers found in profiles');
      return [];
    }

    const offersData = allOffers.map((offer, globalIndex) => {
      return `Offer ${globalIndex + 1}:
ID: ${offer.profile_id}_${offer.offer_index}
Text: ${offer.offer_text}
Offered by: ${offer.profile_name}${offer.profile_country ? ` (${offer.profile_country})` : ''}`;
    }).join('\n\n');

const prompt = `You are a professional matching system. Analyze these individual offers and find the ones that best match the search query.

Search Query: "${query}"

Available Offers:
${offersData}

Instructions:
1. Focus EXCLUSIVELY on the "Text" field of each offer - this is what people are actively offering or willing to provide
2. Match offers based on their content relevance to the query
3. Return the offer IDs that are most relevant to the query
4. ONLY include offers that are highly relevant - if no offers match well, return an empty array
5. Maximum 5 offer IDs

CRITICAL: Return ONLY a JSON array of offer IDs, with no explanations before or after. Your entire response must be a valid JSON array.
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

      try {
        const jsonMatch = content.match(/\[\s*(?:"[^"]*"\s*,?\s*)*\]/);
        const jsonContent = jsonMatch ? jsonMatch[0] : content.trim();
        
        console.log('Extracted JSON content:', jsonContent);
        const offerIds = JSON.parse(jsonContent);
        console.log('Parsed offer IDs from Groq:', offerIds);
        
        if (!Array.isArray(offerIds)) {
          console.error('Groq response is not an array:', offerIds);
          return [];
        }

        const validIds = offerIds.filter(id => 
          typeof id === 'string' && allOffers.some((_, index) => `${allOffers[index].profile_id}_${allOffers[index].offer_index}` === id)
        ).slice(0, 5);
        
        console.log('Valid offer IDs after filtering:', validIds);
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
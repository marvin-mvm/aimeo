
import { ProfileForAnalysis } from './types.ts'

export class GroqService {
  private apiKey: string;

  constructor() {
    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY not configured');
    }
    this.apiKey = groqApiKey;
  }

  async findRelevantProfiles(query: string, profiles: ProfileForAnalysis[]): Promise<string[]> {
    console.log('Sending request to Groq API with simplified payload');

    // Create a concise prompt with only essential information
    const profileSummaries = profiles.map(profile => {
      const contentInfo = profile.content_summaries.length > 0 
        ? ` Content: ${profile.content_summaries.join('; ')}`
        : '';
      
      return `ID: ${profile.id}, Name: ${profile.name} ${profile.surname || ''}, Bio: ${profile.bio}, Summary: ${profile.ai_summary}${contentInfo}`;
    }).join('\n');

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [
          {
            role: 'system',
            content: `You are an expert at matching user search queries to relevant profiles. 
            
            You will receive a search query and a list of profiles with their AI summaries and content summaries.
            
            Your task is to identify the 3 most relevant profiles based on:
            1. AI summary relevance to the query
            2. Content summaries matching the query
            3. Bio and personal information matching the query
            4. Overall professional relevance
            
            ONLY include profiles that are highly relevant - if no profiles match well, return an empty array.
            Return ONLY a JSON array of the 3 most relevant profile IDs, ordered by relevance (most relevant first).
            Example: ["profile-id-1", "profile-id-2", "profile-id-3"]`
          },
          {
            role: 'user',
            content: `Search query: "${query}"
            
            Profiles:
            ${profileSummaries}`
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      })
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error:', groqResponse.status, errorText);
      
      // Check if it's a rate limit error and return empty results gracefully
      if (groqResponse.status === 429) {
        console.log('Rate limit hit, returning empty results');
        return [];
      }
      
      throw new Error(`Groq API error: ${groqResponse.statusText}`);
    }

    const groqData = await groqResponse.json();
    const message = groqData.choices[0].message;
    
    // Check both content and reasoning fields
    let groqResult = message.content || '';
    if (!groqResult || groqResult.trim() === '') {
      console.log('Content field empty, checking reasoning field');
      groqResult = message.reasoning || '';
    }

    console.log('Groq AI response:', groqResult);

    return this.parseProfileIds(groqResult, profiles);
  }

  private parseProfileIds(groqResult: string, profiles: ProfileForAnalysis[]): string[] {
    try {
      return JSON.parse(groqResult);
    } catch (parseError) {
      console.error('Failed to parse Groq response:', parseError);
      // Fallback: return first 3 profiles
      return profiles.slice(0, 3).map(p => p.id);
    }
  }
}

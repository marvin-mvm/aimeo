export class GroqService {
  private apiKey: string;

  constructor() {
    this.apiKey = Deno.env.get('GROQ_API_KEY') || '';
  }

  async findRelevantProfiles(query: string, profiles: any[]) {
    console.log('=== GROQ SERVICE DEBUG ===');
    console.log('Query:', query);
    console.log('Profiles count:', profiles.length);
    
    const profilesData = profiles.map(profile => {
      const servicesText = profile.services?.map((service: any) => 
        `${service.title} - ${service.description} (${service.price})`
      ).join('; ') || '';

      return `ID: ${profile.id}
Name: ${profile.name} ${profile.surname}
Bio: ${profile.bio}
Country: ${profile.country}
Age: ${profile.age}
AI Summary: ${profile.ai_summary}
Services: ${servicesText}`;
    }).join('\n---\n');

    console.log('Prepared', profiles.length, 'profiles for analysis');

    const prompt = `You are an AI assistant helping to match user queries with service providers based on their offerings.

QUERY: "${query}"

PROFILES TO ANALYZE:
${profilesData}

Based on the query, identify which profiles offer the most relevant services. Focus on:
- Service titles and descriptions
- Pricing and value propositions
- Professional expertise and background
- Geographic relevance if mentioned
- Service quality indicators

Return ONLY a JSON array of profile IDs that match the query, ordered by relevance (most relevant first).
Maximum 5 results. ONLY include profiles that are highly relevant - if no profiles match well, return an empty array.

Example response format: ["id1", "id2", "id3"]`;

    console.log('Sending query to Groq:', query);
    console.log('API Key present:', !!this.apiKey);

    const requestBody = {
      model: 'llama3-70b-8192',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.1,
      max_tokens: 300
    };

    console.log('Groq request body:', JSON.stringify(requestBody, null, 2));

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    console.log('Groq response status:', response.status);
    console.log('Groq response headers:', JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Groq API error:', errorText);
      throw new Error(`Groq API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    console.log('Groq response data:', JSON.stringify(data, null, 2));

    const content = data.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content in Groq response');
    }

    // Extract JSON array from response
    const jsonMatch = content.match(/\[[\s\S]*?\]/);
    if (!jsonMatch) {
      console.log('No valid JSON array found in response:', content);
      return [];
    }

    try {
      const profileIds = JSON.parse(jsonMatch[0]);
      console.log('Groq returned profile IDs:', profileIds);
      return Array.isArray(profileIds) ? profileIds : [];
    } catch (error) {
      console.error('Error parsing profile IDs:', error);
      return [];
    }
  }
}

import { AIResponse } from './types.ts'

export class AIService {
  private groqApiKey: string;

  constructor() {
    const apiKey = Deno.env.get('GROQ_API_KEY');
    if (!apiKey) {
      throw new Error('GROQ_API_KEY not configured');
    }
    this.groqApiKey = apiKey;
  }

  async generateSummary(prompt: string): Promise<string> {
    console.log('Sending comprehensive context to AI for persona generation');

    const systemPrompt = `Create a professional persona summary in exactly this format:

[User Identity]: [Name] is a [role/title] [location/context] who [primary expertise/focus].
[Link Descriptions]: [Domain1]: [brief description]. [Domain2]: [brief description].

STRICT REQUIREMENTS:
- Maximum 400 characters total (including spaces)
- Use ONLY facts from the provided information
- For links: Start with domain name, then brief description
- 2-3 sentences maximum
- NO intro phrases like "Here is the professional persona summary:" or similar
- NO meta-commentary or introductory text
- Begin directly with the persona content`;

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'llama3-70b-8192',
        temperature: 0.3,
        max_tokens: 100
      })
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error:', errorText);
      throw new Error(`AI service error: ${groqResponse.statusText}`);
    }

    const groqData: AIResponse = await groqResponse.json();
    let aiSummary = groqData.choices?.[0]?.message?.content;

    if (!aiSummary) {
      throw new Error('No AI summary generated');
    }

    // Clean up common intro phrases and meta-commentary
    aiSummary = this.cleanIntroSentences(aiSummary);

    // Enforce 400 character limit strictly
    if (aiSummary.length > 400) {
      aiSummary = aiSummary.substring(0, 400).trim();
      const lastSpace = aiSummary.lastIndexOf(' ');
      if (lastSpace > 350) {
        aiSummary = aiSummary.substring(0, lastSpace);
      }
    }

    console.log(`Generated AI summary with ${aiSummary.length} characters`);
    return aiSummary;
  }

  private cleanIntroSentences(text: string): string {
    // Remove common intro phrases that shouldn't be part of the persona
    const introPatterns = [
      /^Here is a professional persona summary that synthesizes the provided information:\s*/i,
      /^Here is a professional summary:\s*/i,
      /^Based on the comprehensive analysis.*?:\s*/i,
      /^This is a professional persona summary:\s*/i,
      /^Professional persona summary:\s*/i,
      /^The following is a.*?summary:\s*/i,
      /^Here's a.*?summary:\s*/i,
      /^This professional summary.*?:\s*/i,
      /^Based on the information provided:\s*/i,
      /^According to the analysis:\s*/i,
      /^From the provided information:\s*/i,
    ];

    let cleanedText = text.trim();
    
    for (const pattern of introPatterns) {
      cleanedText = cleanedText.replace(pattern, '');
    }

    // Remove any remaining leading colons or dashes
    cleanedText = cleanedText.replace(/^[:\-\s]+/, '');
    
    return cleanedText.trim();
  }
}

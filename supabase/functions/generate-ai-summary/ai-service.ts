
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

    const systemPrompt = `Create a professional persona summary as a natural, flowing paragraph that reads like a professional bio.

ANALYSIS GUIDELINES:
- Identify if the name is a company/business or a person
- For companies: Use "is a [business type] in [location]" (e.g., "is a Business in the Philippines")
- For individuals: Use "is a [professional role] based in [location]"
- Connect location naturally with their work context
- Synthesize information from links into flowing sentences, not bullet points
- Use transitions like "Their website...highlights", "specializes in", "who supports"

FORMAT:
Write 2-3 sentences that flow together as a coherent paragraph:
1st sentence: [Name] is a [business/role] in [location] who [primary expertise/focus and specialization].
2nd sentence: Their [platform/website] [domain] [describe what it showcases/offers/highlights].

EXAMPLE OF EXCELLENT OUTPUT:
"Onyx Epoxy Resin is a Business in the Philippines who specializes in E-commerce for Epoxy Resin products and community development. Their website onyxepoxy.com highlights how the company supports artists, hobbyists, and beginners in launching and growing resin businesses."

STRICT REQUIREMENTS:
- Maximum 400 characters total (including spaces)
- Use ONLY facts from the provided information
- Write in proper, flowing English with correct grammar
- Connect ideas naturally, not as a list
- 2-3 sentences maximum
- NO intro phrases like "Here is the professional persona summary:" or similar
- NO meta-commentary or introductory text
- Begin directly with the persona content
- Make it read like a professional biography, not a template`;

    console.log('Calling Groq API with model: llama-3.1-8b-instant');
    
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
        model: 'llama-3.1-8b-instant',
        temperature: 0.3,
        max_tokens: 200
      })
    });

    console.log('Groq API response status:', groqResponse.status);

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error response:', errorText);
      console.error('Groq API status:', groqResponse.status);
      throw new Error(`AI service error (${groqResponse.status}): ${errorText}`);
    }

    const groqData: AIResponse = await groqResponse.json();
    console.log('Groq API response received:', JSON.stringify(groqData, null, 2));
    
    let aiSummary = groqData.choices?.[0]?.message?.content;

    if (!aiSummary) {
      console.error('No content in Groq response. Full response:', JSON.stringify(groqData, null, 2));
      throw new Error('No AI summary generated - API returned empty content');
    }

    console.log('AI summary generated successfully, length:', aiSummary.length);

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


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

    const systemPrompt = `You are an AI assistant that creates concise, professional persona summaries using only the provided profile information. Your task is to write a direct, 2–3 sentence summary (maximum 500 characters including spaces) that highlights the user's exact skills, specializations, and focus areas.

✅ Only use facts explicitly mentioned.
🚫 Do not add assumptions, generalizations, or inferred expertise.
🚫 Do not start with phrases like "Here is a summary…", "This is a professional summary...", "Based on the information...", "[Name] is a multifaceted professional…", or any similar intro phrases.
✅ Begin immediately with relevant details from the profile (e.g., "Sarah specializes in...")
🚫 Avoid words like "excels," "renowned," "expert," or similar unless directly stated.
✅ Prioritize factual tone over marketing fluff.
✅ CRITICAL: Pay attention to link context - distinguish between personal portfolios, owned companies, and employment.
✅ For owned companies: Use "owns/founded" language
✅ For employment: Use "works at/employed by" language
✅ For portfolios: Focus on individual skills and expertise
🚫 NEVER include meta-commentary, explanations, or intro sentences in your response.
✅ Your response should be ONLY the persona summary, nothing else.`;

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
        temperature: 0.7,
        max_tokens: 150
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

    // Enforce 500 character limit strictly
    if (aiSummary.length > 500) {
      aiSummary = aiSummary.substring(0, 500).trim();
      const lastSpace = aiSummary.lastIndexOf(' ');
      if (lastSpace > 400) {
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

import { AIResponse } from './types.ts'

export class AIMarkdownService {
  private groqApiKey: string;

  constructor() {
    const apiKey = Deno.env.get('GROQ_API_KEY');
    if (!apiKey) {
      throw new Error('GROQ_API_KEY not configured');
    }
    this.groqApiKey = apiKey;
  }

  async generateMarkdownSummary(prompt: string): Promise<string> {
    console.log('Generating comprehensive markdown summary for Aimeo');

    // Estimate token count (rough approximation: 1 token ≈ 4 characters)
    const estimatedTokens = Math.ceil((prompt.length) / 4);
    console.log(`Estimated input tokens: ${estimatedTokens}`);
    
    // Prepare final prompt and model selection
    let finalPrompt = prompt;
    const modelToUse = 'openai/gpt-oss-120b';
    const maxTokens = 4000;
    
    // If content is too large, truncate intelligently
    if (estimatedTokens > 5000) { // Leave buffer for system prompt and response
      console.log('Content too large, applying intelligent truncation. Original tokens:', estimatedTokens);
      
      // Intelligent truncation: Keep profile info and most important sections
      const sections = prompt.split('\n\n');
      let truncatedPrompt = '';
      let currentLength = 0;
      const maxLength = 15000; // Rough character limit
      
      for (const section of sections) {
        if (currentLength + section.length < maxLength) {
          truncatedPrompt += section + '\n\n';
          currentLength += section.length;
        } else if (section.includes('PROFILE INFORMATION') || section.includes('BIO/WORK DESCRIPTION')) {
          // Always include profile info even if we're over limit
          truncatedPrompt += section + '\n\n';
        }
      }
      
      finalPrompt = truncatedPrompt + '\n[Note: Some content was truncated due to length limits]';
      console.log(`Truncated content from ${prompt.length} to ${finalPrompt.length} characters`);
    }

    const systemPrompt = `You are an AI assistant that creates comprehensive markdown-formatted professional listings. Your task is to create a detailed, well-structured markdown document that lists ALL available information about the person's professional profile without summarizing or personalizing it.

FORMATTING REQUIREMENTS:
✅ Use proper markdown formatting with headers (#, ##, ###)
✅ Use bullet points for lists
✅ Use tables for structured data when appropriate
✅ Include ALL information provided - nothing should be omitted
✅ Create clear sections for each type of content
✅ Use emphasis (*italic*, **bold**) appropriately
✅ Include links in proper markdown format when available

CONTENT REQUIREMENTS - JUST LIST, DON'T SUMMARIZE:
✅ List full profile information (name, age, country, bio, work description, FAQ)
✅ List ALL projects with exact descriptions provided
✅ List ALL products with exact pricing and details
✅ List ALL services with exact pricing and details
✅ List ALL offers exactly as written
✅ List ALL asks exactly as written
✅ List ALL social links and work platform links
✅ List ALL website content analysis information - BUT DO NOT attribute website content as personal skills or expertise
✅ Use exact information provided - do not interpret, summarize, or add assumptions
✅ Organize information logically by sections

CRITICAL: WEBSITE CONTENT DISCLAIMER:
🚫 DO NOT present information from scraped websites as the person's personal skills or expertise
✅ Instead, list website content as "Content found on [website name]" or "Information from [website]"
✅ Make it clear this is content from external websites, not personal attributes
✅ Use phrases like "Website content shows..." or "Found on website..."

STRUCTURE GUIDELINES:
✅ Start with a profile header section
✅ Create dedicated sections for each content type
✅ Use consistent formatting throughout
✅ List all content verbatim without modification
✅ Include all relevant details exactly as provided
✅ Separate personal profile info from external website content

🚫 Do NOT summarize, interpret, or personalize any content
🚫 Do NOT add assumptions or generalizations
🚫 Do NOT combine or synthesize information - just list it
🚫 Do NOT attribute website content as personal characteristics
✅ Your response should be ONLY the markdown content listing all information, nothing else.`;

    console.log('Calling Groq API for markdown generation...');
    console.log('Model:', modelToUse, 'Max tokens:', maxTokens);
    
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
            content: finalPrompt
          }
        ],
        model: modelToUse,
        temperature: 0.3,
        max_tokens: maxTokens
      })
    });

    console.log('Groq API response status:', groqResponse.status);

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error response:', errorText);
      console.error('Groq API status:', groqResponse.status);
      throw new Error(`AI markdown service error (${groqResponse.status}): ${errorText}`);
    }

    const groqData: AIResponse = await groqResponse.json();
    console.log('Groq API response received for markdown, has content:', !!groqData.choices?.[0]?.message?.content);
    
    let markdownContent = groqData.choices?.[0]?.message?.content;

    if (!markdownContent) {
      console.error('No content in Groq response. Full response:', JSON.stringify(groqData, null, 2));
      throw new Error('No markdown content generated - API returned empty content');
    }

    console.log(`Generated markdown summary with ${markdownContent.length} characters`);
    return markdownContent.trim();
  }
}
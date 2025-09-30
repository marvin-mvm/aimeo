
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'
import "https://deno.land/x/xhr@0.1.0/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PersonaRequest {
  name: string;
  surname?: string;
  linkType: string;
  scrapedData: {
    title: string;
    description: string;
    content: string;
    url: string;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get user from authorization header for credit validation
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Consume credits for persona generation
    console.log(`Consuming 1 credit for persona generation by user: ${user.id}`);
    const { data: result, error: consumeError } = await supabase
      .rpc('consume_credits', {
        p_user_id: user.id,
        p_credits_to_consume: 1,
        p_action_type: 'ai_persona',
        p_action_metadata: { feature: 'persona_generation' }
      });

    if (consumeError) {
      console.error('Error consuming credits:', consumeError);
      return new Response(
        JSON.stringify({ error: 'Failed to consume credits' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!result) {
      return new Response(
        JSON.stringify({ error: 'Insufficient credits', success: false }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { name, surname, linkType, scrapedData }: PersonaRequest = await req.json()
    
    // Build full name for display and logging
    const fullName = surname ? `${name} ${surname}` : name
    
    console.log(`Generating persona for ${fullName} from ${linkType}:`, scrapedData.url)

    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      throw new Error('GROQ_API_KEY is not configured')
    }

    // Build the persona generation prompt using the full name - STRICTLY LIMITED TO 400 CHARACTERS
    const prompt = `Based on the following scraped website content, generate a very concise AI persona for ${fullName}. This is their ${linkType.toLowerCase()}.

Website URL: ${scrapedData.url}
Title: ${scrapedData.title}
Description: ${scrapedData.description}

Content:
${scrapedData.content.substring(0, 3000)}

Create a VERY CONCISE professional persona (MAXIMUM 400 characters including spaces and punctuation):
- Start with their name and main profession/role
- Include 2-3 key skills or specializations
- Mention one notable achievement or focus area
- Keep it factual and professional

CRITICAL: The response must be EXACTLY 400 characters or less. Count every character including spaces and punctuation. Be extremely concise.

Example format: "${fullName} is a [profession] specializing in [key skills]. Known for [achievement/focus]. Expert in [specialization]."

Focus on the most important facts from the website content. Third-person narrative style.`

    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are an expert at creating EXTREMELY CONCISE professional personas from website content. You must STRICTLY limit responses to 400 characters maximum. Count every character including spaces and punctuation. Extract only the most essential information and present it as a very brief professional profile.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.3,
        max_tokens: 150,
      }),
    })

    if (!response.ok) {
      const errorData = await response.text()
      console.error('Groq API error:', errorData)
      throw new Error(`Groq API error: ${response.status}`)
    }

    const data = await response.json()
    const persona = data.choices?.[0]?.message?.content

    if (!persona) {
      throw new Error('No persona generated from AI response')
    }

    // Strictly enforce 400 character limit
    const trimmedPersona = persona.length > 400 ? persona.substring(0, 400).trim() : persona

    console.log(`Persona generated successfully for ${fullName} with ${trimmedPersona.length} characters (original: ${persona.length})`)

    return new Response(
      JSON.stringify({ 
        success: true,
        persona: trimmedPersona,
        name,
        surname,
        fullName,
        linkType,
        sourceUrl: scrapedData.url,
        character_count: trimmedPersona.length
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in generate-persona function:', error)
    return new Response(
      JSON.stringify({ 
        error: (error as any)?.message || 'Internal server error',
        success: false 
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

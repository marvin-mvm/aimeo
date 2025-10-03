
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

    // Validate that we have meaningful content
    if (!name || name.trim().length === 0) {
      return new Response(
        JSON.stringify({ 
          error: 'Name is required to generate an AI persona',
          success: false 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // STRICT: Check content length - require at least 150 characters in main content
    const contentLength = (scrapedData.content || '').trim().length
    const combinedContent = `${scrapedData.title} ${scrapedData.description} ${scrapedData.content}`
    const combinedLower = combinedContent.toLowerCase()
    
    // Must have substantial content in the main content field
    if (contentLength < 150) {
      return new Response(
        JSON.stringify({ 
          error: 'Insufficient content: The provided link must contain at least 150 characters describing your professional work, role, or background.',
          success: false 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }
    
    // Check for professional job titles or roles (specific, not generic)
    const jobTitles = ['developer', 'designer', 'engineer', 'manager', 'specialist', 'consultant', 
                       'founder', 'ceo', 'cto', 'cfo', 'director', 'analyst', 'architect', 
                       'coordinator', 'lead', 'head of', 'vp', 'president', 'officer', 'agent',
                       'coach', 'instructor', 'teacher', 'professor', 'researcher', 'scientist']
    const hasJobTitle = jobTitles.some(title => combinedLower.includes(title))
    
    // Check for professional experience indicators
    const experienceIndicators = ['i am a', 'i work as', 'i specialize in', 'my role', 'my position',
                                  'currently working', 'years of experience', 'expertise in', 
                                  'professional', 'my background', 'i help', 'i build', 'i create',
                                  'my work', 'my profession', 'working as', 'working in']
    const hasExperienceIndicator = experienceIndicators.some(indicator => combinedLower.includes(indicator))
    
    // STRICT: Must have BOTH sufficient content AND work description
    if (!hasJobTitle && !hasExperienceIndicator) {
      return new Response(
        JSON.stringify({ 
          error: 'Missing work description: The provided link must clearly describe your professional role, job title, or what you do professionally (e.g., LinkedIn, portfolio, or professional bio).',
          success: false 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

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

CRITICAL INSTRUCTIONS - YOU MUST FOLLOW THESE RULES:
1. ONLY use information that is EXPLICITLY stated in the provided content above - this is your ONLY source of truth
2. NEVER invent, assume, or fabricate ANY details not present in the content
3. NEVER add job titles, skills, specializations, or achievements unless they are CLEARLY and EXPLICITLY mentioned in the content
4. DO NOT make up website domains, company names, technologies, or specific details
5. If you cannot find clear professional information in the content, respond with: "Insufficient professional information available"
6. When uncertain about ANY detail, OMIT it rather than guessing or inventing
7. Your credibility depends on accuracy - it is better to say less than to invent information

Create a VERY CONCISE professional persona (MAXIMUM 400 characters including spaces and punctuation):
- Start with their name and location
- ONLY include profession/role if explicitly stated in the content
- ONLY include skills or specializations if clearly mentioned in the content
- ONLY mention achievements if specifically stated in the content
- If content is minimal, just state: "${fullName} is based in [location]"

CRITICAL: The response must be EXACTLY 400 characters or less. Count every character including spaces and punctuation. Be extremely concise.

Example for minimal data: "${fullName} is based in the USA."
Example for rich data: "${fullName} is a [profession from content] specializing in [skills from content]. Known for [achievement from content]."

USE ONLY FACTS FROM THE PROVIDED CONTENT. Third-person narrative style.`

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
            content: 'You are an expert at creating EXTREMELY CONCISE professional personas from website content. ABSOLUTE RULES YOU MUST FOLLOW: 1) The provided content is your ONLY source of truth - NEVER use external knowledge 2) NEVER invent, fabricate, or assume ANY information not explicitly stated 3) DO NOT add job titles, skills, technologies, or achievements unless CLEARLY stated in the content 4) If content lacks professional information, respond ONLY with: "Insufficient professional information available" 5) STRICTLY limit responses to 400 characters maximum 6) Your accuracy is MORE important than completeness - when in doubt, say LESS. Inventing information destroys credibility.'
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

    // Check if AI couldn't find enough information
    if (persona.toLowerCase().includes('insufficient professional information')) {
      return new Response(
        JSON.stringify({ 
          error: 'Unable to generate persona: the provided link does not contain enough professional information about work, career, or business activities.',
          success: false 
        }),
        { 
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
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

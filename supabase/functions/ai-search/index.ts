
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { query } = await req.json()
    
    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log('Search query received:', query)

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get Groq API key from secrets
    const groqApiKey = Deno.env.get('GROQ_API_KEY')
    if (!groqApiKey) {
      console.error('Groq API key not found')
      return new Response(
        JSON.stringify({ error: 'Groq API key not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Fetch all profiles with AI summaries
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, name, surname, nickname, bio, work_description, country, points, ai_summary, created_at')
      .not('ai_summary', 'is', null)
      .not('ai_summary', 'eq', '')

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError)
      return new Response(
        JSON.stringify({ error: 'Failed to fetch profiles' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`Found ${profiles?.length || 0} profiles with AI summaries`)

    if (!profiles || profiles.length === 0) {
      return new Response(
        JSON.stringify({ matches: [] }),
        { 
          status: 200, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Get counts for social links and projects for each profile
    const profilesWithCounts = await Promise.all(
      profiles.map(async (profile) => {
        const [socialLinks, projects] = await Promise.all([
          supabase.from('social_links').select('id').eq('profile_id', profile.id),
          supabase.from('projects').select('id').eq('profile_id', profile.id)
        ])

        return {
          ...profile,
          project_count: projects.data?.length || 0,
          social_links_count: socialLinks.data?.length || 0
        }
      })
    )

    // Use Groq to find the best matches
    const groqPrompt = `
You are a professional matching system. Given a search query and a list of professional profiles, identify the most relevant matches based on their AI summaries and work descriptions.

Search Query: "${query}"

Profiles:
${profilesWithCounts.map((profile, index) => `
${index + 1}. ID: ${profile.id}, Name: ${profile.name}, Points: ${profile.points}
   Summary: ${profile.ai_summary}
   Work: ${profile.work_description || 'Not specified'}
`).join('\n')}

Please analyze each profile's relevance to the search query. Return ONLY a JSON array with the IDs of the most relevant profiles, ordered by relevance (most relevant first). Return up to 3 profiles, but if there are fewer relevant matches, return fewer results.

Example format: ["profile-id-1", "profile-id-2", "profile-id-3"]

Only return the JSON array, no other text.`

    console.log('Sending request to Groq API')

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'user',
            content: groqPrompt
          }
        ],
        temperature: 0.1,
        max_tokens: 1000,
      }),
    })

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text()
      console.error('Groq API error:', errorText)
      return new Response(
        JSON.stringify({ error: 'AI search failed' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const groqData = await groqResponse.json()
    const aiContent = groqData.choices[0]?.message?.content

    console.log('Groq AI response:', aiContent)

    let relevantProfileIds: string[] = []
    try {
      relevantProfileIds = JSON.parse(aiContent)
      console.log('Parsed profile IDs:', relevantProfileIds)
    } catch (e) {
      console.error('Failed to parse AI response:', aiContent)
      // Fallback: return top profiles sorted by points (limit to 3)
      relevantProfileIds = profilesWithCounts
        .sort((a, b) => b.points - a.points)
        .slice(0, 3)
        .map(p => p.id)
    }

    // Get the relevant profiles and sort by the order returned by AI (preserving relevance ranking)
    const matchedProfiles = relevantProfileIds
      .map(id => profilesWithCounts.find(profile => profile.id === id))
      .filter(profile => profile !== undefined)
      .slice(0, 3) // Ensure we never return more than 3

    console.log(`Returning ${matchedProfiles.length} matched profiles`)

    return new Response(
      JSON.stringify({ matches: matchedProfiles }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('Error in ai-search function:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

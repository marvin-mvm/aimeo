
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { SearchQuery, SearchResponse } from './types.ts'
import { ProfileFetcher } from './profile-fetcher.ts'
import { GroqService } from './groq-service.ts'
import { ProfileMatcher } from './profile-matcher.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { query }: SearchQuery = await req.json()
    console.log('Search query received:', query)

    // Initialize services
    const profileFetcher = new ProfileFetcher()
    const groqService = new GroqService()
    const profileMatcher = new ProfileMatcher()

    // Fetch and prepare profiles
    const profiles = await profileFetcher.fetchProfiles()
    const profilesForAnalysis = profileFetcher.prepareProfilesForAnalysis(profiles)

    // Find relevant profiles using Groq AI
    const matchedProfileIds = await groqService.findRelevantProfiles(query, profilesForAnalysis)

    // Get detailed matched profiles with counts
    const validProfiles = await profileMatcher.getMatchedProfiles(matchedProfileIds, profiles)

    console.log('Returning', validProfiles.length, 'matched profiles from', profiles.length, 'total profiles')

    const response: SearchResponse = { matches: validProfiles }

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in ai-search function:', error)
    return new Response(
      JSON.stringify({ error: (error as any)?.message || 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

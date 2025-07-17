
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
  console.log('=== AI Search Persona Function Called ===');
  console.log('Request method:', req.method);
  console.log('Request URL:', req.url);

  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const requestBody = await req.json()
    const { query }: SearchQuery = requestBody
    console.log('=== PERSONA SEARCH REQUEST ===');
    console.log('Query received:', query);
    console.log('Request body:', requestBody);

    if (!query || !query.trim()) {
      console.error('Empty query received');
      throw new Error('Query is required');
    }

    // Initialize services
    console.log('Initializing services...');
    const profileFetcher = new ProfileFetcher()
    const groqService = new GroqService()
    const profileMatcher = new ProfileMatcher()

    // Fetch and prepare profiles
    console.log('Fetching profiles for persona search...');
    const profiles = await profileFetcher.fetchProfiles()
    console.log(`Fetched ${profiles.length} profiles`);
    
    const profilesForAnalysis = profileFetcher.prepareProfilesForAnalysis(profiles)
    console.log(`Prepared ${profilesForAnalysis.length} profiles for analysis`);

    // Find relevant profiles using Groq AI with persona-focused prompt
    const personaQuery = `Find professionals/personas that match: ${query}. Focus on their skills, expertise, background, and professional capabilities.`
    console.log('Sending query to Groq:', personaQuery);
    
    const matchedProfileIds = await groqService.findRelevantProfiles(personaQuery, profilesForAnalysis)
    console.log('Groq returned profile IDs:', matchedProfileIds);

    // Get detailed matched profiles with counts
    console.log('Getting matched profiles with details...');
    const validProfiles = await profileMatcher.getMatchedProfiles(matchedProfileIds, profiles)
    console.log(`Returning ${validProfiles.length} matched personas from ${profiles.length} total profiles`);

    const response: SearchResponse = { matches: validProfiles }

    console.log('=== PERSONA SEARCH RESPONSE ===');
    console.log('Response matches count:', validProfiles.length);
    console.log('Sample response (first 2 matches):', validProfiles.slice(0, 2));

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('=== PERSONA SEARCH ERROR ===');
    console.error('Error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

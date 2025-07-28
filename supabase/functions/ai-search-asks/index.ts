import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { SearchQuery, SearchResponse } from './types.ts'
import { AsksFetcher } from './asks-fetcher.ts'
import { GroqService } from './groq-service.ts'
import { AsksMatcher } from './asks-matcher.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('=== AI Search Asks Function Called ===');
  console.log('Request method:', req.method);
  console.log('Request URL:', req.url);

  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const requestBody = await req.json()
    const { query }: SearchQuery = requestBody
    console.log('=== ASKS SEARCH REQUEST ===');
    console.log('Query received:', query);
    console.log('Request body:', requestBody);

    if (!query || !query.trim()) {
      console.error('Empty query received');
      throw new Error('Query is required');
    }

    // Initialize services
    console.log('Initializing services...');
    const asksFetcher = new AsksFetcher()
    const groqService = new GroqService()
    const asksMatcher = new AsksMatcher()

    // Fetch profiles with asks
    console.log('Fetching profiles with asks...');
    const profiles = await asksFetcher.fetchProfilesWithAsks()
    console.log(`Fetched ${profiles.length} profiles with asks`);
    
    if (profiles.length === 0) {
      console.log('No profiles with asks found, returning empty results');
      return new Response(
        JSON.stringify({ matches: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    const profilesForAnalysis = asksFetcher.prepareProfilesForAnalysis(profiles)
    console.log(`Prepared ${profilesForAnalysis.length} profiles for analysis`);

    // Find relevant asks using Groq AI with asks-focused prompt
    const asksQuery = `Find individual asks that match: ${query}. Focus on what people are looking for or need help with.`
    console.log('Sending query to Groq:', asksQuery);
    
    let matchedAskIds = []
    try {
      matchedAskIds = await groqService.findRelevantAsks(asksQuery, profilesForAnalysis)
      console.log('Groq returned ask IDs:', matchedAskIds);
    } catch (groqError) {
      console.error('Groq service error:', groqError.message);
      // Continue with empty matches rather than failing the request
      matchedAskIds = []
    }

    // Get detailed matched asks
    console.log('Getting matched asks with details...');
    const matchedAsks = await asksMatcher.getMatchedAsks(matchedAskIds, profiles)
    console.log(`Returning ${matchedAsks.length} matched asks from ${profiles.length} total profiles`);

    const response: SearchResponse = { matches: matchedAsks }

    console.log('=== ASKS SEARCH RESPONSE ===');
    console.log('Response matches count:', matchedAsks.length);
    console.log('Sample response (first 2 matches):', matchedAsks.slice(0, 2));

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('=== ASKS SEARCH ERROR ===');
    console.error('Error details:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    return new Response(
      JSON.stringify({ error: error.message, matches: [] }), // Include empty matches array
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
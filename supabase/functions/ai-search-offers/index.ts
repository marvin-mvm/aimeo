
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { SearchQuery, SearchResponse } from './types.ts'
import { OffersFetcher } from './offers-fetcher.ts'
import { GroqService } from './groq-service.ts'
import { OffersMatcher } from './offers-matcher.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('=== AI Search Offers Function Called ===');
  console.log('Request method:', req.method);
  console.log('Request URL:', req.url);

  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const requestBody = await req.json()
    const { query }: SearchQuery = requestBody
    console.log('=== OFFERS SEARCH REQUEST ===');
    console.log('Query received:', query);
    console.log('Request body:', requestBody);

    if (!query || !query.trim()) {
      console.error('Empty query received');
      throw new Error('Query is required');
    }

    // Initialize services
    console.log('Initializing services...');
    const offersFetcher = new OffersFetcher()
    const groqService = new GroqService()
    const offersMatcher = new OffersMatcher()

    // Fetch profiles with offers
    console.log('Fetching profiles with offers...');
    const profiles = await offersFetcher.fetchProfilesWithOffers()
    console.log(`Fetched ${profiles.length} profiles with offers`);
    
    const profilesForAnalysis = offersFetcher.prepareProfilesForAnalysis(profiles)
    console.log(`Prepared ${profilesForAnalysis.length} profiles for analysis`);

    // Find relevant profiles using Groq AI with offers-focused prompt
    const offersQuery = `Find professionals who are making offers that match: ${query}. Focus on their offers, services they're providing, and what they're willing to give or help with.`
    console.log('Sending query to Groq:', offersQuery);
    
    const matchedProfileIds = await groqService.findRelevantProfiles(offersQuery, profilesForAnalysis)
    console.log('Groq returned profile IDs:', matchedProfileIds);

    // Get detailed matched profiles with counts
    console.log('Getting matched profiles with details...');
    const validProfiles = await offersMatcher.getMatchedProfiles(matchedProfileIds, profiles)
    console.log(`Returning ${validProfiles.length} matched offer providers from ${profiles.length} total profiles`);

    const response: SearchResponse = { matches: validProfiles }

    console.log('=== OFFERS SEARCH RESPONSE ===');
    console.log('Response matches count:', validProfiles.length);
    console.log('Sample response (first 2 matches):', validProfiles.slice(0, 2));

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('=== OFFERS SEARCH ERROR ===');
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

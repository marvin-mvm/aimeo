
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { SearchQuery, SearchResponse } from './types.ts'
import { ProductsFetcher } from './products-fetcher.ts'
import { GroqService } from './groq-service.ts'
import { ProductsMatcher } from './products-matcher.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  console.log('=== AI Search Products Function Called ===');
  console.log('Request method:', req.method);
  console.log('Request URL:', req.url);

  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const requestBody = await req.json()
    const { query }: SearchQuery = requestBody
    console.log('=== PRODUCTS SEARCH REQUEST ===');
    console.log('Query received:', query);
    console.log('Request body:', requestBody);

    if (!query || !query.trim()) {
      console.error('Empty query received');
      throw new Error('Query is required');
    }

    // Initialize services
    console.log('Initializing services...');
    const productsFetcher = new ProductsFetcher()
    const groqService = new GroqService()
    const productsMatcher = new ProductsMatcher()

    // Fetch profiles with products
    console.log('Fetching profiles with products...');
    const profiles = await productsFetcher.fetchProfilesWithProducts()
    console.log(`Fetched ${profiles.length} profiles with products`);
    
    const profilesForAnalysis = productsFetcher.prepareProfilesForAnalysis(profiles)
    console.log(`Prepared ${profilesForAnalysis.length} profiles for analysis`);

    // Find relevant profiles using Groq AI with products-focused prompt
    const productsQuery = `Find professionals who offer products/services that match: ${query}. Focus on their products, services, offerings, and business capabilities.`
    console.log('Sending query to Groq:', productsQuery);
    
    const matchedProfileIds = await groqService.findRelevantProfiles(productsQuery, profilesForAnalysis)
    console.log('Groq returned profile IDs:', matchedProfileIds);

    // Get detailed matched profiles with counts
    console.log('Getting matched profiles with details...');
    const validProfiles = await productsMatcher.getMatchedProfiles(matchedProfileIds, profiles)
    console.log(`Returning ${validProfiles.length} matched product providers from ${profiles.length} total profiles`);

    const response: SearchResponse = { matches: validProfiles }

    console.log('=== PRODUCTS SEARCH RESPONSE ===');
    console.log('Response matches count:', validProfiles.length);
    console.log('Sample response (first 2 matches):', validProfiles.slice(0, 2));

    return new Response(
      JSON.stringify(response),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('=== PRODUCTS SEARCH ERROR ===');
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

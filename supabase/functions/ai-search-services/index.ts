
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { ServicesFetcher } from "./services-fetcher.ts";
import { GroqService } from "./groq-service.ts";
import { ServicesMatcher } from "./services-matcher.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log('=== AI Search Services Function Called ===');
  console.log('Request URL:', req.url);
  console.log('Request method:', req.method);

  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    console.log('Handling CORS preflight request');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Initializing services...');
    const servicesFetcher = new ServicesFetcher();
    const groqService = new GroqService();
    const servicesMatcher = new ServicesMatcher();

    const body = await req.json();
    console.log('Request body:', body);
    
    const { query } = body;
    
    if (!query) {
      return new Response(
        JSON.stringify({ error: 'Query is required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('=== SERVICES SEARCH REQUEST ===');
    console.log('Query received:', query);

    // Fetch profiles with services
    console.log('Fetching profiles for services search...');
    const profiles = await servicesFetcher.fetchProfilesWithServices();
    console.log('Fetched', profiles.length, 'profiles');

    // Filter profiles that have services and AI summaries
    const profilesWithServices = profiles.filter(profile => 
      profile.services && 
      profile.services.length > 0 && 
      profile.ai_summary
    );
    console.log('Found', profilesWithServices.length, 'profiles with services');

    if (profilesWithServices.length === 0) {
      console.log('No profiles with services found');
      return new Response(
        JSON.stringify({ 
          matches: [],
          message: 'No service providers found matching your criteria.'
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Prepare profiles for AI analysis
    const preparedProfiles = servicesFetcher.prepareProfilesForAnalysis(profilesWithServices);

    // Use Groq to find relevant profiles
    const searchQuery = `Find service providers that match: ${query}. Focus on their services, expertise, and professional capabilities.`;
    const matchedProfileIds = await groqService.findRelevantProfiles(searchQuery, preparedProfiles);
    console.log('Groq matched profile IDs:', matchedProfileIds);

    console.log('Getting matched profiles with details...');
    const matchedProfiles = await servicesMatcher.getMatchedProfiles(matchedProfileIds);

    console.log('=== SERVICES SEARCH RESPONSE ===');
    console.log('Response matches count:', matchedProfiles.length);
    console.log('Sample response (first 2 matches):', JSON.stringify(matchedProfiles.slice(0, 2), null, 2));
    console.log('Returning', matchedProfiles.length, 'matched service providers from', profilesWithServices.length, 'total profiles');

    return new Response(
      JSON.stringify({ 
        matches: matchedProfiles,
        query: query,
        total_profiles: profilesWithServices.length,
        matched_count: matchedProfiles.length
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Error in ai-search-services function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

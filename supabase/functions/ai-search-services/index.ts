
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

    // Fetch all profiles with services
    const profiles = await servicesFetcher.fetchProfilesWithServices();
    console.log(`Fetched ${profiles.length} profiles with services`);

    // Prepare individual services for AI analysis
    const servicesData = servicesFetcher.prepareServicesForAnalysis(profiles);
    console.log(`Prepared ${servicesData.length} services for analysis`);

    if (servicesData.length === 0) {
      console.log('No services available for analysis');
      return new Response(JSON.stringify({ matches: [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Use Groq to find relevant services
    const relevantServiceIds = await groqService.findRelevantServices(query, servicesData);
    console.log(`Found ${relevantServiceIds.length} relevant service IDs:`, relevantServiceIds);

    // Get detailed information for matched services
    const matchedServices = await servicesMatcher.getMatchedServices(relevantServiceIds);
    console.log(`Retrieved detailed info for ${matchedServices.length} services`);

    return new Response(JSON.stringify({ matches: matchedServices }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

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

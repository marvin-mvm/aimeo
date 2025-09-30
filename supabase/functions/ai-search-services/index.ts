
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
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
    // Extract client IP for guest limit checking
    const clientIP = req.headers.get('x-forwarded-for')?.split(',')[0] || 
                     req.headers.get('x-real-ip') || 
                     req.headers.get('cf-connecting-ip') || 
                     '127.0.0.1';
    console.log('Client IP detected:', clientIP);

    // Check authorization header to determine if user is authenticated
    const authHeader = req.headers.get('authorization');
    const isGuest = !authHeader || authHeader === 'Bearer null' || authHeader === 'Bearer undefined';
    console.log('Is guest user:', isGuest);

    // For guest users, check search limits
    if (isGuest) {
      const supabase = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      );

      console.log('Checking guest search limits for IP:', clientIP);
      const { data: limitResult, error: limitError } = await supabase
        .rpc('check_guest_search_limit', { p_ip_address: clientIP });

      if (limitError) {
        console.error('Error checking guest limits:', limitError);
        throw new Error('Failed to validate search request');
      }

      const searchLimit = limitResult?.[0];
      console.log('Guest limit check result:', searchLimit);

      if (!searchLimit?.allowed) {
        console.log('Guest search limit exceeded');
        return new Response(
          JSON.stringify({ 
            error: 'Search limit exceeded',
            message: `You have reached the daily limit of 5 searches. ${searchLimit.remaining_searches} searches remaining.`,
            resetTime: searchLimit.reset_time,
            isLimitExceeded: true
          }),
          { 
            status: 429, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }
      console.log(`Guest search allowed. Remaining: ${searchLimit.remaining_searches}`);
    }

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
    let relevantServiceIds: string[] = [];
    try {
      relevantServiceIds = await groqService.findRelevantServices(query, servicesData);
      console.log(`Found ${relevantServiceIds.length} relevant service IDs:`, relevantServiceIds);
    } catch (groqError: any) {
      console.error('Groq service error:', groqError?.message);
      // Continue with empty results rather than failing
      relevantServiceIds = [];
    }

    // Get detailed information for matched services
    const matchedServices = await servicesMatcher.getMatchedServices(relevantServiceIds);
    console.log(`Retrieved detailed info for ${matchedServices.length} services`);

    return new Response(JSON.stringify({ matches: matchedServices }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    console.error('Error in ai-search-services function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        details: error?.message || 'Unknown error'
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

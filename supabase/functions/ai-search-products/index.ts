import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3'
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

    // Fetch all profiles with products
    const profiles = await productsFetcher.fetchProfilesWithProducts();
    console.log(`Fetched ${profiles.length} profiles with products`);

    // Prepare individual products for AI analysis
    const productsData = productsFetcher.prepareProductsForAnalysis(profiles);
    console.log(`Prepared ${productsData.length} products for analysis`);

    if (productsData.length === 0) {
      console.log('No products available for analysis');
      return new Response(JSON.stringify({ matches: [] }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    // Use Groq to find relevant products
    let relevantProductIds: string[] = [];
    try {
      relevantProductIds = await groqService.findRelevantProducts(query, productsData);
      console.log(`Found ${relevantProductIds.length} relevant product IDs:`, relevantProductIds);
    } catch (groqError: any) {
      console.error('Groq service error:', groqError?.message);
      // Continue with empty results rather than failing
      relevantProductIds = [];
    }

    // Get detailed information for matched products
    const matchedProducts = await productsMatcher.getMatchedProducts(relevantProductIds);
    console.log(`Retrieved detailed info for ${matchedProducts.length} products`);

    console.log('=== PRODUCTS SEARCH RESPONSE ===');
    console.log('Response matches count:', matchedProducts.length);
    console.log('Sample response (first 2 matches):', matchedProducts.slice(0, 2));

    return new Response(JSON.stringify({ matches: matchedProducts }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    console.error('=== PRODUCTS SEARCH ERROR ===');
    console.error('Error details:', error);
    console.error('Error message:', error?.message);
    console.error('Error stack:', error?.stack);
    
    return new Response(
      JSON.stringify({ error: error?.message || 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})
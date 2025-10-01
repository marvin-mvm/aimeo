
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// CRITICAL SAFEGUARD: Server-side rate limiting
// Tracks last consumption time per user to prevent rapid-fire requests
const userLastConsumption = new Map<string, number>();
const MINIMUM_SECONDS_BETWEEN_CONSUMPTION = 1; // Minimum 1 second between credit consumption

interface ConsumeCreditsRequest {
  action_type: 'ai_persona' | 'ai_summary' | 'search';
  credits_to_consume?: number;
  action_metadata?: any;
}

interface GetCreditsResponse {
  credits_remaining: number;
  total_credits: number;
  credits_reset_date: string;
  tier: string;
  base_credits_remaining: number;
  base_credits_total: number;
  base_credits_reset_date: string;
  additional_credits_remaining: number;
  additional_credits_total: number;
  additional_credits_reset_date: string | null;
  subscription_status: string;
  paypal_subscription_id?: string;
}

const authenticateUser = async (req: Request, supabase: any) => {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) {
    return { error: 'Missing authorization header', status: 401 };
  }

  const token = authHeader.replace('Bearer ', '');
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  
  if (authError || !user) {
    console.error('Authentication error:', authError);
    return { error: 'Invalid or expired token', status: 401 };
  }

  return { user };
};

const getOrCreateUserCredits = async (supabase: any, userId: string) => {
  // First check if user has credit record
  let { data: credits, error: creditsError } = await supabase
    .from('user_credits')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (creditsError && creditsError.code === 'PGRST116') {
    // No credits record found, create one using database trigger
    console.log(`Creating new credits record for user: ${userId}`);
    const { data: newCredits, error: createError } = await supabase
      .from('user_credits')
      .insert({
        user_id: userId,
        tier: 'free',
        base_credits_remaining: 50, // Updated from 10 to 50
        base_credits_total: 50, // Updated from 10 to 50
        base_credits_reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        additional_credits_remaining: 0,
        additional_credits_total: 0,
        credits_remaining: 50, // Updated legacy field for backward compatibility
        total_credits: 50, // Updated legacy field for backward compatibility
        credits_reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        subscription_status: 'inactive'
      })
      .select()
      .single();
    
    if (createError) {
      console.error('Error creating credits:', createError);
      throw new Error('Failed to initialize credits');
    }
    credits = newCredits;
  } else if (creditsError) {
    console.error('Error fetching credits:', creditsError);
    throw new Error('Failed to fetch credits');
  }

  // Use the database function to handle dual credit resets
  const { error: resetError } = await supabase.rpc('reset_monthly_credits');
  
  if (resetError) {
    console.error('Error in reset_monthly_credits:', resetError);
    // Don't throw error - continue with existing credits
  } else {
    // Refetch credits after potential reset
    const { data: refreshedCredits, error: refreshError } = await supabase
      .from('user_credits')
      .select('*')
      .eq('user_id', userId)
      .single();
    
    if (!refreshError && refreshedCredits) {
      credits = refreshedCredits;
    }
  }

  return credits;
};

serve(async (req) => {
  console.log(`Credit manager called: ${req.method} ${req.url}`);
  
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Authenticate user
    const authResult = await authenticateUser(req, supabase);
    if (authResult.error) {
      return new Response(
        JSON.stringify({ error: authResult.error }),
        { status: authResult.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const { user } = authResult;

    // GET /credit-manager - Get user's current credits
    if (req.method === 'GET') {
      console.log(`Getting credits for user: ${user.id}`);
      
      const credits = await getOrCreateUserCredits(supabase, user.id);

      // CRITICAL FIX: Aggressive orphaned payment detection and correction
      let finalTier = credits.tier;
      let needsUpdate = false;
      
      // Check for orphaned pending_payment status
      if (credits.subscription_status === 'pending_payment' && 
          credits.paypal_subscription_id && 
          credits.last_payment_date) {
        const paymentAge = Date.now() - new Date(credits.last_payment_date).getTime();
        // If payment is older than 2 minutes, consider it processed
        if (paymentAge > 2 * 60 * 1000) {
          console.log(`Fixing orphaned pending_payment for user ${user.id}`);
          credits.subscription_status = 'active';
          finalTier = 'starter';
          needsUpdate = true;
        }
      }
      
      // Validate tier consistency
      if (credits.subscription_status === 'active' && credits.additional_credits_total > 0 && credits.tier !== 'starter') {
        console.log(`Tier inconsistency detected: subscription active but tier is ${credits.tier}, correcting to starter`);
        finalTier = 'starter';
        needsUpdate = true;
      }
      
      // Apply updates if needed
      if (needsUpdate) {
        await supabase
          .from('user_credits')
          .update({ 
            tier: finalTier, 
            subscription_status: credits.subscription_status,
            updated_at: new Date().toISOString() 
          })
          .eq('user_id', user.id);
        
        // Log the fix
        await supabase
          .from('credit_transactions')
          .insert({
            user_id: user.id,
            credits_used: 0,
            action_type: 'tier_consistency_fix',
            action_metadata: {
              fixed_at: new Date().toISOString(),
              old_tier: credits.tier,
              new_tier: finalTier,
              reason: 'automatic_tier_sync_on_credit_fetch'
            }
          });
      }

      const response: GetCreditsResponse = {
        credits_remaining: credits.credits_remaining,
        total_credits: credits.total_credits,
        credits_reset_date: credits.credits_reset_date,
        tier: finalTier,
        base_credits_remaining: credits.base_credits_remaining,
        base_credits_total: credits.base_credits_total,
        base_credits_reset_date: credits.base_credits_reset_date,
        additional_credits_remaining: credits.additional_credits_remaining,
        additional_credits_total: credits.additional_credits_total,
        additional_credits_reset_date: credits.additional_credits_reset_date,
        subscription_status: credits.subscription_status || 'inactive',
        paypal_subscription_id: credits.paypal_subscription_id
      };

      console.log('Returning credits:', response);
      return new Response(
        JSON.stringify(response),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // POST /credit-manager - Consume credits for an action
    if (req.method === 'POST') {
      let body: ConsumeCreditsRequest;
      
      try {
        const requestText = await req.text();
        console.log('POST request body:', requestText);
        
        if (!requestText || requestText.trim() === '') {
          return new Response(
            JSON.stringify({ 
              error: 'Empty request body - no data provided for credit consumption',
              success: false 
            }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
        body = JSON.parse(requestText);
        console.log('Parsed request body:', body);
        
        if (!body.action_type) {
          return new Response(
            JSON.stringify({ 
              error: 'Missing action_type in request body',
              success: false 
            }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        return new Response(
          JSON.stringify({ 
            error: 'Invalid JSON in request body',
            success: false 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { action_type, credits_to_consume = 1, action_metadata } = body;

      // CRITICAL SAFEGUARD: Validate credits_to_consume
      if (typeof credits_to_consume !== 'number' || !Number.isInteger(credits_to_consume)) {
        console.error('Invalid credits_to_consume type:', typeof credits_to_consume, credits_to_consume);
        return new Response(
          JSON.stringify({ 
            error: 'credits_to_consume must be an integer',
            success: false 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (credits_to_consume < 0) {
        console.error('CRITICAL: Attempt to consume negative credits:', credits_to_consume);
        return new Response(
          JSON.stringify({ 
            error: 'credits_to_consume must be non-negative',
            success: false 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!['ai_persona', 'ai_summary', 'search'].includes(action_type)) {
        return new Response(
          JSON.stringify({ 
            error: 'Invalid action_type. Must be one of: ai_persona, ai_summary, search',
            success: false 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Handle special case for credit initialization (0 credits)
      // SAFEGUARD: This should rarely be called since client now blocks 0 credits
      if (credits_to_consume === 0) {
        console.log('Credit initialization request - returning current credits (client should block this)');
        const credits = await getOrCreateUserCredits(supabase, user.id);
        return new Response(
          JSON.stringify({ 
            success: true, 
            credits_remaining: credits.credits_remaining,
            total_credits: credits.total_credits,
            credits_reset_date: credits.credits_reset_date,
            tier: credits.tier,
            base_credits_remaining: credits.base_credits_remaining,
            base_credits_total: credits.base_credits_total,
            base_credits_reset_date: credits.base_credits_reset_date,
            additional_credits_remaining: credits.additional_credits_remaining,
            additional_credits_total: credits.additional_credits_total,
            additional_credits_reset_date: credits.additional_credits_reset_date,
            subscription_status: credits.subscription_status || 'inactive',
            paypal_subscription_id: credits.paypal_subscription_id
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // CRITICAL SAFEGUARD: Server-side rate limiting check
      const now = Date.now();
      const lastConsumption = userLastConsumption.get(user.id);
      
      if (lastConsumption) {
        const secondsSinceLastConsumption = (now - lastConsumption) / 1000;
        
        if (secondsSinceLastConsumption < MINIMUM_SECONDS_BETWEEN_CONSUMPTION) {
          console.warn(`[RATE LIMIT] User ${user.id} blocked: ${secondsSinceLastConsumption.toFixed(3)}s since last consumption (minimum: ${MINIMUM_SECONDS_BETWEEN_CONSUMPTION}s)`);
          
          return new Response(
            JSON.stringify({ 
              error: `Rate limit: Please wait ${MINIMUM_SECONDS_BETWEEN_CONSUMPTION} second(s) between actions`,
              success: false,
              rate_limited: true,
              retry_after: MINIMUM_SECONDS_BETWEEN_CONSUMPTION - secondsSinceLastConsumption
            }),
            { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': String(Math.ceil(MINIMUM_SECONDS_BETWEEN_CONSUMPTION - secondsSinceLastConsumption)) } }
          );
        }
      }
      
      // Update last consumption time for this user
      userLastConsumption.set(user.id, now);

      console.log(`[CREDIT CONSUMPTION] ${new Date().toISOString()} - Consuming ${credits_to_consume} credits for ${action_type} by user: ${user.id}`);

      // Use the database function to safely consume credits
      const { data: result, error: consumeError } = await supabase
        .rpc('consume_credits', {
          p_user_id: user.id,
          p_credits_to_consume: credits_to_consume,
          p_action_type: action_type,
          p_action_metadata: action_metadata || null
        });

      if (consumeError) {
        console.error('Error consuming credits:', consumeError);
        return new Response(
          JSON.stringify({ 
            error: 'Failed to consume credits',
            success: false 
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!result) {
        return new Response(
          JSON.stringify({ 
            error: 'Insufficient credits',
            success: false 
          }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get updated credits
      const updatedCredits = await getOrCreateUserCredits(supabase, user.id);

      return new Response(
        JSON.stringify({ 
          success: true, 
          credits_remaining: updatedCredits.credits_remaining,
          total_credits: updatedCredits.total_credits,
          credits_reset_date: updatedCredits.credits_reset_date,
          tier: updatedCredits.tier,
          base_credits_remaining: updatedCredits.base_credits_remaining,
          base_credits_total: updatedCredits.base_credits_total,
          base_credits_reset_date: updatedCredits.base_credits_reset_date,
          additional_credits_remaining: updatedCredits.additional_credits_remaining,
          additional_credits_total: updatedCredits.additional_credits_total,
          additional_credits_reset_date: updatedCredits.additional_credits_reset_date,
          subscription_status: updatedCredits.subscription_status || 'inactive',
          paypal_subscription_id: updatedCredits.paypal_subscription_id
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ 
        error: 'Method not allowed',
        success: false 
      }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Edge function error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        success: false 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

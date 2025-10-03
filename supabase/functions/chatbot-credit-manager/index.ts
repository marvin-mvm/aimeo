// Phase 2 Refactored: Clean, maintainable chatbot credit management
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
};

// ============= TYPE DEFINITIONS =============

interface AllocationResponse {
  allocated_credits: number;
  allocation_consumed: number;
  remaining_credits: number;
  reset_date: string;
  consumed_credits: number; // Legacy field - kept for backwards compatibility
  main_balance_after?: number; // Updated main balance (only in PUT response)
  monthly_usage: number; // Current month's total consumed credits
}

interface UpdateAllocationRequest {
  allocated_credits: number;
}

interface ConsumeCreditsRequest {
  profile_owner_id: string;
  credits_to_consume: number;
  idempotency_key?: string;
}

interface AllocationResult {
  success: boolean;
  new_allocated: number;
  new_remaining: number;
  main_balance_after: number;
  error_message: string;
}

interface ConsumeResult {
  success: boolean;
  remaining: number;
  error_message: string;
}

// ============= HELPER FUNCTIONS =============

function extractUserId(authHeader: string | null): string {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Missing or invalid authorization header');
  }

  try {
    const jwt = authHeader.replace('Bearer ', '');
    const payload = JSON.parse(atob(jwt.split('.')[1]));
    return payload.sub;
  } catch (error) {
    throw new Error('Invalid JWT token');
  }
}

// ============= MAIN HANDLER =============

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // ========== GET: Fetch current allocation ==========
    if (req.method === 'GET') {
      const userId = extractUserId(req.headers.get('Authorization'));
      console.log(`[GET] Fetching allocation for user: ${userId}`);

      const { data, error } = await supabaseClient
        .rpc('get_or_create_chatbot_allocation', { p_user_id: userId });

      if (error) {
        console.error('[GET] Error fetching allocation:', error);
        throw error;
      }

      const allocation = data?.[0] || {
        allocated_credits: 0,
        allocation_consumed: 0,
        remaining_credits: 0,
        reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0],
        consumed_credits: 0, // Legacy field
      };

      // Get current month's usage (format: YYYY-MM)
      const currentMonthYear = new Date().toISOString().slice(0, 7);
      const { data: usageData } = await supabaseClient
        .from('chatbot_usage_analytics')
        .select('total_consumed')
        .eq('user_id', userId)
        .eq('month_year', currentMonthYear)
        .maybeSingle();

      const response: AllocationResponse = {
        ...allocation,
        monthly_usage: usageData?.total_consumed || 0,
      };

      console.log(`[GET] Success:`, response);
      return new Response(JSON.stringify(response), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ========== PUT: Update allocation ==========
    if (req.method === 'PUT') {
      const userId = extractUserId(req.headers.get('Authorization'));
      const { allocated_credits }: UpdateAllocationRequest = await req.json();

      if (typeof allocated_credits !== 'number' || allocated_credits < 0) {
        throw new Error('Invalid allocated_credits value');
      }

      console.log(`[PUT] User ${userId} setting allocation to ${allocated_credits}`);

      // Call atomic database function
      const { data, error } = await supabaseClient
        .rpc('allocate_chatbot_credits', {
          p_user_id: userId,
          p_new_allocation: allocated_credits,
        });

      if (error) {
        console.error('[PUT] Database error:', error);
        throw error;
      }

      const result: AllocationResult = data?.[0];

      if (!result || !result.success) {
        console.error(`[PUT] Allocation failed:`, result?.error_message);
        return new Response(
          JSON.stringify({ error: result?.error_message || 'Allocation failed' }),
          { 
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          }
        );
      }

      console.log(`[PUT] Success: Allocated ${result.new_allocated}, Main balance: ${result.main_balance_after}`);

      // Fetch updated allocation to return (includes fresh data)
      const { data: updatedData } = await supabaseClient
        .rpc('get_or_create_chatbot_allocation', { p_user_id: userId });

      const allocation = updatedData?.[0] || {
        allocated_credits: 0,
        allocation_consumed: 0,
        remaining_credits: 0,
        reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0],
        consumed_credits: 0,
      };

      // Get current month's usage
      const currentMonthYear = new Date().toISOString().slice(0, 7);
      const { data: usageData } = await supabaseClient
        .from('chatbot_usage_analytics')
        .select('total_consumed')
        .eq('user_id', userId)
        .eq('month_year', currentMonthYear)
        .maybeSingle();

      const response: AllocationResponse = { 
        ...allocation,
        main_balance_after: result.main_balance_after, // Return updated main balance
        monthly_usage: usageData?.total_consumed || 0,
      };

      return new Response(JSON.stringify(response), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ========== POST: Consume credits ==========
    if (req.method === 'POST') {
      const { profile_owner_id, credits_to_consume, idempotency_key }: ConsumeCreditsRequest = 
        await req.json();

      if (!profile_owner_id || typeof credits_to_consume !== 'number' || credits_to_consume <= 0) {
        throw new Error('Invalid request parameters');
      }

      console.log(`[POST] Consuming ${credits_to_consume} credits for profile owner ${profile_owner_id}`);
      if (idempotency_key) {
        console.log(`[POST] Idempotency key: ${idempotency_key}`);
        
        // Check if this idempotency key was already processed (within last 5 minutes)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
        const { data: existingTransaction, error: checkError } = await supabaseClient
          .from('credit_transactions')
          .select('id, credits_used')
          .eq('user_id', profile_owner_id)
          .eq('action_type', 'personal_chatbot')
          .gte('created_at', fiveMinutesAgo)
          .eq('action_metadata->>idempotency_key', idempotency_key)
          .maybeSingle();
        
        if (!checkError && existingTransaction) {
          console.log(`[POST] Idempotency: Request already processed, returning cached result`);
          
          // Get current remaining credits
          const { data: allocationData } = await supabaseClient
            .rpc('get_or_create_chatbot_allocation', { p_user_id: profile_owner_id });
          
          const remaining = allocationData?.[0]?.remaining_credits || 0;
          
          return new Response(
            JSON.stringify({ success: true, remaining, cached: true }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
      }

      // Call atomic database function with idempotency key
      const { data, error } = await supabaseClient
        .rpc('consume_chatbot_credits', {
          p_user_id: profile_owner_id,
          p_credits_to_consume: credits_to_consume,
          p_idempotency_key: idempotency_key,
        });

      if (error) {
        console.error('[POST] Database error:', error);
        throw error;
      }

      const result: ConsumeResult = data?.[0];

      if (!result || !result.success) {
        console.error(`[POST] Consumption failed:`, result?.error_message);
        return new Response(
          JSON.stringify({ success: false, error: result?.error_message || 'Consumption failed' }),
          {
            status: 402,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      console.log(`[POST] Success: ${result.remaining} credits remaining`);

      return new Response(
        JSON.stringify({ success: true, remaining: result.remaining }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    throw new Error(`Method ${req.method} not allowed`);

  } catch (error: any) {
    console.error('[ERROR]', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});

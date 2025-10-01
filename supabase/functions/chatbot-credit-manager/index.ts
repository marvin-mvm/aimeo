import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
};

interface UpdateAllocationRequest {
  allocated_credits: number;
}

interface ConsumeChatbotCreditsRequest {
  profile_owner_id: string;
  credits_to_consume: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client with service role key
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // For GET and PUT requests, check if there's an auth header for authenticated users
    let user_id: string | null = null;
    
    if (req.method === 'GET' || req.method === 'PUT') {
      const authHeader = req.headers.get('Authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        try {
          const jwt = authHeader.replace('Bearer ', '');
          const payload = JSON.parse(atob(jwt.split('.')[1]));
          user_id = payload.sub;
        } catch (error) {
          console.error('Error parsing JWT:', error);
          throw new Error('Invalid authentication token');
        }
      }
      
      if (!user_id) {
        throw new Error('Authentication required for this operation');
      }
    }

    console.log(`Chatbot credit manager called: ${req.method}`, user_id ? `for user ${user_id}` : 'for credit consumption');

    if (req.method === 'GET') {
      // Get chatbot credit allocation
      const { data, error } = await supabaseClient
        .rpc('get_or_create_chatbot_allocation', { p_user_id: user_id });

      if (error) {
        console.error('Error getting chatbot allocation:', error);
        throw error;
      }

      const allocation = data?.[0] || {
        allocated_credits: 0,
        consumed_credits: 0,
        remaining_credits: 0,
        reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };

      return new Response(JSON.stringify(allocation), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (req.method === 'PUT') {
      // Update allocation
      const { allocated_credits }: UpdateAllocationRequest = await req.json();

      if (typeof allocated_credits !== 'number' || allocated_credits < 0) {
        throw new Error('Invalid allocated_credits value');
      }

      console.log(`[ALLOCATION UPDATE START] User ${user_id} requesting allocation of ${allocated_credits} credits`);

      // Get current allocation to calculate difference
      const { data: currentAllocationData } = await supabaseClient
        .rpc('get_or_create_chatbot_allocation', { p_user_id: user_id });
      
      const currentAllocation = currentAllocationData?.[0];
      const currentAllocated = currentAllocation?.allocated_credits || 0;
      const currentConsumed = currentAllocation?.consumed_credits || 0;
      
      console.log(`[CURRENT STATE] Allocated: ${currentAllocated}, Consumed: ${currentConsumed}`);

      // IMPORTANT: When user sets allocation to N, they expect N credits available NOW
      // So we need to account for already-consumed credits: allocated = desired_available + consumed
      const desiredAvailable = allocated_credits;
      const adjustedAllocation = desiredAvailable + currentConsumed;
      
      console.log(`[ALLOCATION LOGIC] User wants ${desiredAvailable} credits available, ${currentConsumed} already consumed this month`);
      console.log(`[ALLOCATION LOGIC] Adjusted total allocation: ${adjustedAllocation} (${desiredAvailable} available + ${currentConsumed} consumed)`);
      
      // Calculate how many credits need to be moved based on adjusted allocation
      const creditDifference = adjustedAllocation - currentAllocated;
      
      console.log(`[CREDIT DIFFERENCE] ${creditDifference} credits (${creditDifference > 0 ? 'deducting from' : 'returning to'} main balance)`);

      // Get current main credits
      const { data: mainCredits, error: creditsError } = await supabaseClient
        .from('user_credits')
        .select('base_credits_remaining, additional_credits_remaining')
        .eq('user_id', user_id)
        .single();

      if (creditsError) {
        console.error('Error checking main credits:', creditsError);
        throw new Error('Unable to verify available credits');
      }

      const availableMainCredits = (mainCredits.base_credits_remaining || 0) + (mainCredits.additional_credits_remaining || 0);
      
      console.log(`[MAIN BALANCE] Available: ${availableMainCredits} credits`);

      // Apply 90% maximum allocation rule
      const maxAllowedAllocation = Math.floor(availableMainCredits * 0.9);
      
      // Validate new allocation doesn't exceed available credits
      if (desiredAvailable > availableMainCredits) {
        console.error(`[VALIDATION FAILED] Cannot allocate ${desiredAvailable} credits when only ${availableMainCredits} main credits available`);
        throw new Error(`Cannot allocate more credits (${desiredAvailable}) than available in main pool (${availableMainCredits})`);
      }

      if (desiredAvailable > maxAllowedAllocation) {
        console.error(`[VALIDATION FAILED] Cannot allocate ${desiredAvailable} credits - exceeds 90% limit (${maxAllowedAllocation})`);
        throw new Error(`Cannot allocate more than 90% of your credits. Maximum: ${maxAllowedAllocation} credits`);
      }

      // CRITICAL FIX: Adjust main credit balance based on allocation change
      if (creditDifference !== 0) {
        console.log(`[CREDIT ADJUSTMENT] ${creditDifference > 0 ? 'Deducting' : 'Returning'} ${Math.abs(creditDifference)} credits`);
        
        // Calculate new main balance
        let newBaseCredits = mainCredits.base_credits_remaining;
        let newAdditionalCredits = mainCredits.additional_credits_remaining;
        
        if (creditDifference > 0) {
          // Deducting credits (increasing allocation)
          // Deduct from additional credits first, then base credits
          const deductFromAdditional = Math.min(creditDifference, newAdditionalCredits);
          const deductFromBase = creditDifference - deductFromAdditional;
          
          newAdditionalCredits -= deductFromAdditional;
          newBaseCredits -= deductFromBase;
          
          console.log(`[DEDUCTION] From additional: ${deductFromAdditional}, From base: ${deductFromBase}`);
        } else {
          // Returning credits (decreasing allocation)
          const returnAmount = Math.abs(creditDifference);
          
          // Return to base credits (simpler approach)
          newBaseCredits += returnAmount;
          
          console.log(`[RETURN] Added ${returnAmount} back to base credits`);
        }
        
        // Update main credits
        const { error: updateError } = await supabaseClient
          .from('user_credits')
          .update({
            base_credits_remaining: newBaseCredits,
            additional_credits_remaining: newAdditionalCredits,
            credits_remaining: newBaseCredits + newAdditionalCredits,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user_id);

        if (updateError) {
          console.error('[CRITICAL ERROR] Failed to update main credits:', updateError);
          throw new Error('Failed to update main credit balance');
        }

        console.log(`[MAIN BALANCE UPDATED] New balance: ${newBaseCredits + newAdditionalCredits} credits`);

        // Log the credit movement as a transaction
        const { error: txError } = await supabaseClient
          .from('credit_transactions')
          .insert({
            user_id: user_id,
            credits_used: creditDifference > 0 ? creditDifference : 0,
            action_type: 'chatbot_allocation_adjustment',
            action_metadata: {
              old_allocation: currentAllocated,
              new_allocation: adjustedAllocation,
              desired_available: desiredAvailable,
              consumed_credits: currentConsumed,
              credit_difference: creditDifference,
              operation: creditDifference > 0 ? 'allocated_to_chatbot' : 'returned_from_chatbot'
            }
          });

        if (txError) {
          console.error('[WARNING] Failed to log transaction:', txError);
          // Don't fail the request, but log the warning
        }
      }

      // Update the chatbot allocation
      // IMPORTANT: consumed_credits should NEVER be modified here
      // It's a cumulative counter for the month and should only:
      // 1. Increase when credits are consumed (POST endpoint)
      // 2. Reset to 0 on monthly reset date (database function)
      // Changing allocation should NOT affect consumed_credits
      
      console.log(`[ALLOCATION UPDATE] Setting allocation to ${adjustedAllocation} (${desiredAvailable} available + ${currentConsumed} consumed)`);
      
      const { error: allocationError } = await supabaseClient
        .from('chatbot_credit_allocation')
        .update({ 
          allocated_credits: adjustedAllocation,
          // Do NOT modify consumed_credits - it should remain unchanged
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user_id);

      if (allocationError) {
        console.error('[CRITICAL ERROR] Failed to update chatbot allocation:', allocationError);
        throw allocationError;
      }

      console.log(`[ALLOCATION UPDATED] Successfully set allocation to ${adjustedAllocation} credits (${desiredAvailable} available)`);

      // Get updated allocation to return
      const { data: updatedData, error: fetchError } = await supabaseClient
        .rpc('get_or_create_chatbot_allocation', { p_user_id: user_id });

      if (fetchError) {
        console.error('Error fetching updated allocation:', fetchError);
        throw fetchError;
      }

      const allocation = updatedData?.[0] || {
        allocated_credits: 0,
        consumed_credits: 0,
        remaining_credits: 0,
        reset_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };

      console.log(`[ALLOCATION UPDATE COMPLETE] Final state:`, allocation);

      return new Response(JSON.stringify(allocation), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (req.method === 'POST') {
      // Consume chatbot credits (this is called by the personal chatbot)
      const { profile_owner_id, credits_to_consume }: ConsumeChatbotCreditsRequest = await req.json();

      if (!profile_owner_id || typeof credits_to_consume !== 'number' || credits_to_consume <= 0) {
        console.error('Invalid request parameters:', { profile_owner_id, credits_to_consume });
        throw new Error('Invalid request parameters');
      }

      console.log(`[CREDIT CONSUMPTION START] Attempting to consume ${credits_to_consume} chatbot credits for profile owner ${profile_owner_id}`);

      // First, check current credit levels before consumption
      const { data: beforeData, error: beforeError } = await supabaseClient
        .from('user_credits')
        .select('base_credits_remaining, additional_credits_remaining, credits_remaining')
        .eq('user_id', profile_owner_id)
        .single();

      if (beforeError) {
        console.error('[CREDIT CHECK FAILED] Error checking credits before consumption:', beforeError);
        throw new Error('Unable to verify credit balance');
      }

      console.log('[CREDIT CHECK] Credits before consumption:', beforeData);

      // Consume credits from the profile owner's allocation
      const { data, error } = await supabaseClient
        .rpc('consume_chatbot_credits', { 
          p_user_id: profile_owner_id, 
          p_credits_to_consume: credits_to_consume 
        });

      if (error) {
        console.error('[CREDIT CONSUMPTION FAILED] Error consuming chatbot credits:', error);
        throw error;
      }

      const success = data === true;
      console.log(`[CREDIT CONSUMPTION] Database function result: ${success}`);

      if (!success) {
        console.error('[CREDIT CONSUMPTION FAILED] Function returned false - insufficient credits or allocation');
        return new Response(JSON.stringify({ 
          success: false, 
          error: 'Insufficient credits or allocation' 
        }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Verify credits were actually deducted from main balance
      const { data: afterData, error: afterError } = await supabaseClient
        .from('user_credits')
        .select('base_credits_remaining, additional_credits_remaining, credits_remaining')
        .eq('user_id', profile_owner_id)
        .single();

      if (afterError) {
        console.error('[VERIFICATION FAILED] Error checking credits after consumption:', afterError);
        // Don't fail the request, but log the issue
      } else {
        const creditsDeducted = beforeData.credits_remaining - afterData.credits_remaining;
        console.log('[VERIFICATION] Credits after consumption:', afterData);
        console.log(`[VERIFICATION] Total credits deducted: ${creditsDeducted}`);
        
        if (creditsDeducted !== credits_to_consume) {
          console.error(`[SYNCHRONIZATION ERROR] Expected to deduct ${credits_to_consume} credits but deducted ${creditsDeducted}`);
        } else {
          console.log('[SYNCHRONIZATION SUCCESS] Credits properly deducted from main balance');
        }
      }

      // Verify transaction was logged
      const { data: txData, error: txError } = await supabaseClient
        .from('credit_transactions')
        .select('*')
        .eq('user_id', profile_owner_id)
        .eq('action_type', 'personal_chatbot')
        .order('created_at', { ascending: false })
        .limit(1);

      if (txError || !txData || txData.length === 0) {
        console.error('[TRANSACTION LOGGING FAILED] No transaction record found:', txError);
      } else {
        console.log('[TRANSACTION VERIFIED] Latest transaction logged:', {
          id: txData[0].id,
          credits_used: txData[0].credits_used,
          created_at: txData[0].created_at
        });
      }

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else {
      throw new Error(`Method ${req.method} not allowed`);
    }

  } catch (error: any) {
    console.error('Error in chatbot-credit-manager:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Internal server error' }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
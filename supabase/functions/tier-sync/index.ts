import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TierSyncResponse {
  tier: string;
  subscription_status: string;
  synced: boolean;
  message?: string;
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

serve(async (req) => {
  console.log(`Tier sync called: ${req.method} ${req.url}`);
  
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

    // POST /tier-sync - Verify and sync user tier information
    if (req.method === 'POST') {
      console.log(`Syncing tier for user: ${user.id}`);
      
      // First, try to fix any orphaned pending payments system-wide
      try {
        const { data: orphanedFixes, error: fixError } = await supabase
          .rpc('fix_orphaned_pending_payments');
        
        if (fixError) {
          console.error('Error fixing orphaned payments:', fixError);
        } else if (orphanedFixes && orphanedFixes.length > 0) {
          console.log(`Fixed ${orphanedFixes.length} orphaned payments`);
        }
      } catch (error) {
        console.error('Failed to run orphaned payment fix:', error);
      }
      
      // Get current user credits (potentially updated by orphaned fix)
      const { data: credits, error: creditsError } = await supabase
        .from('user_credits')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (creditsError) {
        console.error('Error fetching user credits:', creditsError);
        return new Response(
          JSON.stringify({ 
            error: 'Failed to fetch user credits',
            tier: 'free',
            subscription_status: 'inactive',
            synced: false
          }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Enhanced validation logic with payment record verification
      let needsSync = false;
      let newTier = credits.tier;
      let newStatus = credits.subscription_status;
      let syncMessage = '';

      // CRITICAL: Validate subscription legitimacy by checking payment records
      if (credits.subscription_status === 'active' && credits.tier !== 'free') {
        // Check if there are any payment records in the last 45 days
        const { data: recentPayments, error: paymentsError } = await supabase
          .from('credit_transactions')
          .select('id, created_at, action_type')
          .eq('user_id', user.id)
          .in('action_type', ['payment_success', 'subscription_renewed'])
          .gte('created_at', new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString())
          .order('created_at', { ascending: false })
          .limit(1);

        if (paymentsError) {
          console.error('Error checking payment records:', paymentsError);
        }

        // If no payment records found in last 45 days, this is an invalid subscription
        if (!recentPayments || recentPayments.length === 0) {
          console.warn(`User ${user.id} has active subscription but NO payment records in last 45 days - downgrading`);
          newTier = 'free';
          newStatus = 'expired';
          needsSync = true;
          syncMessage = 'Subscription expired - no payment records found. Please resubscribe to continue.';
          
          // Log this as a subscription expiration
          await supabase
            .from('credit_transactions')
            .insert({
              user_id: user.id,
              credits_used: 0,
              action_type: 'subscription_expired',
              action_metadata: {
                reason: 'no_payment_records',
                last_payment_date: credits.last_payment_date,
                paypal_subscription_id: credits.paypal_subscription_id,
                days_since_start: Math.floor((Date.now() - new Date(credits.subscription_start_date).getTime()) / (1000 * 60 * 60 * 24)),
                expired_at: new Date().toISOString()
              }
            });
        } else {
          console.log(`User ${user.id} has valid payment record from ${recentPayments[0].created_at}`);
        }
      }

      // Check for orphaned pending_payment status (only if not already flagged for downgrade)
      if (!needsSync && credits.subscription_status === 'pending_payment') {
        if (credits.paypal_subscription_id && 
            credits.last_payment_date && 
            credits.additional_credits_total > 0) {
          
          const timeSincePayment = new Date().getTime() - new Date(credits.last_payment_date).getTime();
          const minutesSincePayment = timeSincePayment / (1000 * 60);
          
          if (minutesSincePayment > 10) { // More than 10 minutes since payment
            console.log(`Fixing orphaned pending payment for user ${user.id}, ${minutesSincePayment} minutes since payment`);
            newStatus = 'active';
            newTier = 'starter';
            needsSync = true;
            syncMessage = `Payment status synchronized - subscription is now active (${Math.round(minutesSincePayment)} minutes after payment)`;
          } else {
            syncMessage = `Payment still processing (${Math.round(minutesSincePayment)} minutes ago)`;
          }
        } else {
          syncMessage = 'Payment is still being processed';
        }
      }
      // Business logic: if subscription is active and additional credits > 0, should be starter (only if not flagged for downgrade)
      else if (!needsSync && credits.subscription_status === 'active' && credits.additional_credits_total > 0) {
        if (credits.tier !== 'starter') {
          newTier = 'starter';
          needsSync = true;
          syncMessage = 'Upgraded to starter tier based on active subscription';
        } else {
          syncMessage = 'Subscription is active and tier is correct';
        }
      }
      // If subscription is not active, should be free tier
      else if (credits.subscription_status !== 'active' && credits.tier !== 'free') {
        newTier = 'free';
        needsSync = true;
        syncMessage = 'Downgraded to free tier due to inactive subscription';
      } else {
        syncMessage = 'Tier and subscription status are already in sync';
      }

      // Perform sync if needed
      if (needsSync) {
        console.log(`Syncing user ${user.id}: tier ${credits.tier} -> ${newTier}, status ${credits.subscription_status} -> ${newStatus}`);
        
        const updateData: any = {
          tier: newTier,
          updated_at: new Date().toISOString()
        };

        if (newStatus !== credits.subscription_status) {
          updateData.subscription_status = newStatus;
        }

        const { error: updateError } = await supabase
          .from('user_credits')
          .update(updateData)
          .eq('user_id', user.id);

        if (updateError) {
          console.error('Error updating tier:', updateError);
          return new Response(
            JSON.stringify({ 
              error: 'Failed to sync tier',
              tier: credits.tier,
              subscription_status: credits.subscription_status,
              synced: false
            }),
            { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Log the sync action
        await supabase
          .from('credit_transactions')
          .insert({
            user_id: user.id,
            credits_used: 0,
            action_type: 'tier_sync_manual',
            action_metadata: {
              old_tier: credits.tier,
              new_tier: newTier,
              old_status: credits.subscription_status,
              new_status: newStatus,
              sync_reason: syncMessage,
              sync_timestamp: new Date().toISOString()
            }
          });
      }

      const response: TierSyncResponse = {
        tier: newTier,
        subscription_status: newStatus,
        synced: needsSync,
        message: syncMessage
      };

      console.log('Tier sync response:', response);
      return new Response(
        JSON.stringify(response),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Tier sync error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        tier: 'free',
        subscription_status: 'inactive',
        synced: false
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
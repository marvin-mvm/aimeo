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

    // GET /tier-sync - Verify and sync user tier information
    if (req.method === 'GET') {
      console.log(`Syncing tier for user: ${user.id}`);
      
      // Get current user credits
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

      // Validate tier consistency
      let needsSync = false;
      let newTier = credits.tier;
      let newStatus = credits.subscription_status;

      // Business logic: if subscription is active and additional credits > 0, should be starter
      if (credits.subscription_status === 'active' && credits.additional_credits_total > 0) {
        if (credits.tier !== 'starter') {
          newTier = 'starter';
          needsSync = true;
        }
      }
      
      // If subscription is not active, should be free tier
      if (credits.subscription_status !== 'active' && credits.tier !== 'free') {
        newTier = 'free';
        needsSync = true;
      }

      // Perform sync if needed
      if (needsSync) {
        console.log(`Syncing tier from ${credits.tier} to ${newTier} for user ${user.id}`);
        
        const { error: updateError } = await supabase
          .from('user_credits')
          .update({
            tier: newTier,
            updated_at: new Date().toISOString()
          })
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
      }

      const response: TierSyncResponse = {
        tier: newTier,
        subscription_status: newStatus,
        synced: needsSync,
        message: needsSync ? `Tier synchronized from ${credits.tier} to ${newTier}` : 'Tier already in sync'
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
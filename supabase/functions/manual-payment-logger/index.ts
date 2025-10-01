import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

    const { userId, paymentDate, amount, paypalSubscriptionId, reason } = await req.json();

    if (!userId || !paymentDate || !amount) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Log the manual payment entry
    const { error: logError } = await supabase
      .from('credit_transactions')
      .insert({
        user_id: userId,
        credits_used: 0,
        action_type: 'subscription_renewed',
        action_metadata: {
          subscription_id: paypalSubscriptionId,
          payment_type: 'recurring',
          manually_logged: true,
          reason: reason || 'Manual payment entry - webhook missed',
          logged_at: new Date().toISOString()
        },
        amount_paid: parseFloat(amount),
        created_at: paymentDate
      });

    if (logError) {
      console.error('Error logging manual payment:', logError);
      return new Response(
        JSON.stringify({ error: 'Failed to log payment', details: logError }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ success: true, message: 'Payment logged successfully' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Manual payment logger error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

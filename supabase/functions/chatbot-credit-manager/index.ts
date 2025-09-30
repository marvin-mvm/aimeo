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

      // Get or create allocation first
      await supabaseClient.rpc('get_or_create_chatbot_allocation', { p_user_id: user_id });

      // Update the allocation
      const { error } = await supabaseClient
        .from('chatbot_credit_allocation')
        .update({ allocated_credits })
        .eq('user_id', user_id);

      if (error) {
        console.error('Error updating chatbot allocation:', error);
        throw error;
      }

      // Get updated allocation
      const { data, error: fetchError } = await supabaseClient
        .rpc('get_or_create_chatbot_allocation', { p_user_id: user_id });

      if (fetchError) {
        console.error('Error fetching updated allocation:', fetchError);
        throw fetchError;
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

    } else if (req.method === 'POST') {
      // Consume chatbot credits (this is called by the personal chatbot)
      const { profile_owner_id, credits_to_consume }: ConsumeChatbotCreditsRequest = await req.json();

      if (!profile_owner_id || typeof credits_to_consume !== 'number' || credits_to_consume <= 0) {
        throw new Error('Invalid request parameters');
      }

      console.log(`Attempting to consume ${credits_to_consume} chatbot credits for profile owner ${profile_owner_id}`);

      // Consume credits from the profile owner's allocation
      const { data, error } = await supabaseClient
        .rpc('consume_chatbot_credits', { 
          p_user_id: profile_owner_id, 
          p_credits_to_consume: credits_to_consume 
        });

      if (error) {
        console.error('Error consuming chatbot credits:', error);
        throw error;
      }

      const success = data === true;
      console.log(`Credit consumption result: ${success}`);

      return new Response(JSON.stringify({ success }), {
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
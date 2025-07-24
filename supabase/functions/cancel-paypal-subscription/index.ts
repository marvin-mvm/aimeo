import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CancelSubscriptionRequest {
  subscriptionId: string
  reason?: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { subscriptionId, reason = 'User requested cancellation' }: CancelSubscriptionRequest = await req.json()
    
    const clientId = Deno.env.get('PAYPAL_CLIENT_ID')
    const clientSecret = Deno.env.get('PAYPAL_CLIENT_SECRET')
    
    if (!clientId || !clientSecret) {
      throw new Error('PayPal credentials not configured')
    }

    // PayPal environment configuration
    const isProduction = Deno.env.get('PAYPAL_ENVIRONMENT') === 'production'
    const baseUrl = isProduction ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'

    // Get PayPal access token
    const authResponse = await fetch(`${baseUrl}/v1/oauth2/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${btoa(`${clientId}:${clientSecret}`)}`
      },
      body: 'grant_type=client_credentials'
    })

    const authData = await authResponse.json()
    const accessToken = authData.access_token

    // Cancel PayPal subscription
    const cancelResponse = await fetch(`${baseUrl}/v1/billing/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'PayPal-Request-Id': `cancel-${subscriptionId}-${Date.now()}`
      },
      body: JSON.stringify({
        reason: reason
      })
    })

    if (!cancelResponse.ok) {
      const errorData = await cancelResponse.json()
      console.error('PayPal cancellation failed:', errorData)
      throw new Error('Failed to cancel PayPal subscription')
    }

    // Update user subscription status in database
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get user ID from subscription
    const { data: userCredits, error: fetchError } = await supabase
      .from('user_credits')
      .select('user_id')
      .eq('paypal_subscription_id', subscriptionId)
      .single()

    if (fetchError || !userCredits) {
      console.error('Failed to find user for subscription:', subscriptionId)
      throw new Error('Failed to find user subscription')
    }

    // Update subscription status to cancelled
    const { error: updateError } = await supabase.rpc('update_subscription_status', {
      p_user_id: userCredits.user_id,
      p_status: 'cancelled'
    })

    if (updateError) {
      console.error('Failed to update subscription status:', updateError)
      throw new Error('Failed to update subscription status')
    }

    console.log(`Successfully cancelled subscription ${subscriptionId} for user ${userCredits.user_id}`)

    return new Response(JSON.stringify({
      success: true,
      message: 'Subscription cancelled successfully'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Cancel PayPal subscription error:', error)
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to cancel subscription'
    }), { 
      status: 500, 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
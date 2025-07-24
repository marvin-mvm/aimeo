import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CreateOrderRequest {
  tier: 'starter' | 'paid'
  userId: string
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { tier, userId }: CreateOrderRequest = await req.json()
    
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

    // Define plan IDs based on environment
    const planIds = {
      starter: {
        sandbox: 'P-7TC32355LF948341BNCASIXA',
        production: 'P-STARTER-PRODUCTION-PLAN-ID'  // Replace with production plan ID when ready
      },
      paid: {
        sandbox: 'P-PRO-SANDBOX-PLAN-ID',
        production: 'P-PRO-PRODUCTION-PLAN-ID'
      }
    }
    
    console.log('PayPal integration attempted for tier:', tier, 'user:', userId)
    
    const environment = isProduction ? 'production' : 'sandbox'
    const planId = planIds[tier][environment]

    // Create PayPal subscription
    const subscriptionData = {
      plan_id: planId,
      custom_id: userId,
      application_context: {
        brand_name: 'Aimeo',
        user_action: 'SUBSCRIBE_NOW',
        return_url: `${req.headers.get('origin')}/billing?success=true`,
        cancel_url: `${req.headers.get('origin')}/billing?cancelled=true`
      }
    }

    const subscriptionResponse = await fetch(`${baseUrl}/v1/billing/subscriptions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
        'PayPal-Request-Id': `${userId}-${Date.now()}`
      },
      body: JSON.stringify(subscriptionData)
    })

    const subscription = await subscriptionResponse.json()

    if (!subscriptionResponse.ok) {
      console.error('PayPal subscription creation failed:', subscription)
      throw new Error('Failed to create PayPal subscription')
    }

    // Find approval URL
    const approvalUrl = subscription.links?.find((link: any) => link.rel === 'approve')?.href

    return new Response(JSON.stringify({
      subscriptionId: subscription.id,
      approvalUrl
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })

  } catch (error) {
    console.error('Create PayPal order error:', error)
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to create PayPal order'
    }), { 
      status: 500, 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
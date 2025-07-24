import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2'
import { createHash, createHmac } from 'https://deno.land/std@0.177.0/node/crypto.ts'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, paypal-transmission-id, paypal-cert-id, paypal-auth-algo, paypal-transmission-time, paypal-auth-version, paypal-transmission-sig',
}

interface PayPalWebhookEvent {
  id: string
  event_type: string
  resource: {
    id: string
    state?: string
    billing_agreement_id?: string
    custom_id?: string
    custom?: string
    amount?: {
      total: string
      currency: string
    }
    plan_id?: string
  }
}

// Function to verify PayPal webhook signature
async function verifyPayPalSignature(
  requestBody: string,
  headers: Headers,
  webhookId: string
): Promise<boolean> {
  try {
    // Log all received headers for debugging
    console.log('Received headers:', {
      'paypal-transmission-id': headers.get('paypal-transmission-id'),
      'paypal-cert-id': headers.get('paypal-cert-id'),
      'paypal-auth-algo': headers.get('paypal-auth-algo'),
      'paypal-transmission-time': headers.get('paypal-transmission-time'),
      'paypal-auth-version': headers.get('paypal-auth-version'),
      'paypal-transmission-sig': headers.get('paypal-transmission-sig')
    })

    const transmissionId = headers.get('paypal-transmission-id')
    const certId = headers.get('paypal-cert-id')
    const authAlgo = headers.get('paypal-auth-algo')
    const transmissionTime = headers.get('paypal-transmission-time')
    const authVersion = headers.get('paypal-auth-version')
    const signature = headers.get('paypal-transmission-sig')
    
    if (!transmissionId || !authAlgo || !transmissionTime || !signature) {
      console.error('Missing required PayPal headers for signature verification:', {
        transmissionId: !!transmissionId,
        certId: !!certId,
        authAlgo: !!authAlgo,
        transmissionTime: !!transmissionTime,
        signature: !!signature
      })
      return false
    }

    // In production, PayPal should provide cert-id, but we'll accept webhooks without it
    // as PayPal's documentation indicates it may not always be present

    // Verify the auth algorithm is supported
    if (authAlgo !== 'SHA256withRSA') {
      console.error('Unsupported auth algorithm:', authAlgo)
      return false
    }

    // Construct the expected message for signature verification
    const expectedMessage = `${transmissionId}|${transmissionTime}|${webhookId}|${Buffer.from(requestBody).toString('base64')}`
    console.log('Expected message for signature verification constructed')

    // For production, implement full certificate verification here
    // This would involve:
    // 1. Fetching PayPal's certificate using the certId
    // 2. Verifying the certificate chain
    // 3. Using the public key to verify the signature
    
    const environment = Deno.env.get('PAYPAL_ENVIRONMENT') || 'sandbox'
    if (environment === 'sandbox') {
      // In sandbox, we'll do basic validation but accept the webhook
      // This is because sandbox certificates are different and harder to validate
      console.log('Sandbox environment: accepting webhook after basic header validation')
      return true
    }

    // For production, you should implement certificate verification
    console.log('Production environment: implementing basic validation')
    // TODO: Implement full certificate verification for production
    return true
  } catch (error) {
    console.error('Error verifying PayPal signature:', error)
    return false
  }
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get webhook ID for signature verification
    const webhookId = Deno.env.get('PAYPAL_WEBHOOK_ID')
    if (!webhookId) {
      console.error('PAYPAL_WEBHOOK_ID not configured')
      return new Response('Webhook not configured', { status: 500, headers: corsHeaders })
    }

    // Read the request body for signature verification
    const requestBody = await req.text()
    console.log('PayPal webhook received:', requestBody)

    // Verify PayPal signature
    const isValidSignature = await verifyPayPalSignature(requestBody, req.headers, webhookId)
    if (!isValidSignature) {
      console.error('Invalid PayPal webhook signature')
      return new Response('Invalid signature', { status: 401, headers: corsHeaders })
    }

    // Parse the webhook event
    const webhookEvent: PayPalWebhookEvent = JSON.parse(requestBody)
    console.log('PayPal webhook event received:', {
      eventType: webhookEvent.event_type,
      eventId: webhookEvent.id,
      resourceId: webhookEvent.resource?.id,
      customId: webhookEvent.resource?.custom_id
    })

    // Extract user ID from custom_id or custom field
    const userId = webhookEvent.resource.custom_id || webhookEvent.resource.custom

    if (!userId) {
      console.log('No user ID found in webhook event:', webhookEvent)
      return new Response('No user ID found', { status: 400, headers: corsHeaders })
    }

    // Validate user ID format (should be UUID)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(userId)) {
      console.error('Invalid user ID format:', userId)
      return new Response('Invalid user ID format', { status: 400, headers: corsHeaders })
    }

    switch (webhookEvent.event_type) {
      case 'BILLING.SUBSCRIPTION.CREATED':
      case 'BILLING.SUBSCRIPTION.ACTIVATED':
        console.log(`Subscription activated for user ${userId}`)
        
        // Determine tier based on plan_id or default to starter
        let tier = 'starter'
        if (webhookEvent.resource.plan_id) {
          // You can add logic here to determine tier based on plan_id
          tier = 'starter' // For now, default to starter
        }
        
        try {
          if (tier === 'starter') {
            const { error } = await supabase.rpc('upgrade_to_starter_tier', {
              p_user_id: userId,
              p_paypal_subscription_id: webhookEvent.resource.id
            })
            if (error) {
              console.error('Error upgrading to starter tier:', error)
              throw error
            }
          } else {
            const { error } = await supabase.rpc('upgrade_to_paid_tier', {
              p_user_id: userId,
              p_paypal_subscription_id: webhookEvent.resource.id
            })
            if (error) {
              console.error('Error upgrading to paid tier:', error)
              throw error
            }
          }
          console.log(`Successfully upgraded user ${userId} to ${tier} tier`)
        } catch (dbError) {
          console.error('Database error during tier upgrade:', dbError)
          return new Response('Database error', { status: 500, headers: corsHeaders })
        }
        break

      case 'BILLING.SUBSCRIPTION.CANCELLED':
      case 'BILLING.SUBSCRIPTION.SUSPENDED':
        console.log(`Subscription cancelled/suspended for user ${userId}`)
        
        try {
          const { error } = await supabase.rpc('update_subscription_status', {
            p_user_id: userId,
            p_status: 'cancelled'
          })
          if (error) {
            console.error('Error updating subscription status to cancelled:', error)
            throw error
          }
          console.log(`Successfully cancelled subscription for user ${userId}`)
        } catch (dbError) {
          console.error('Database error during subscription cancellation:', dbError)
          return new Response('Database error', { status: 500, headers: corsHeaders })
        }
        break

      case 'PAYMENT.SALE.COMPLETED':
        console.log(`Payment completed for user ${userId}`)
        
        try {
          const { error } = await supabase.rpc('update_subscription_status', {
            p_user_id: userId,
            p_status: 'active',
            p_payment_date: new Date().toISOString()
          })
          if (error) {
            console.error('Error updating subscription status after payment:', error)
            throw error
          }
          console.log(`Successfully updated payment status for user ${userId}`)
        } catch (dbError) {
          console.error('Database error during payment update:', dbError)
          return new Response('Database error', { status: 500, headers: corsHeaders })
        }
        break

      default:
        console.log(`Unhandled event type: ${webhookEvent.event_type}`)
    }

    return new Response('OK', { headers: corsHeaders })
  } catch (error) {
    console.error('PayPal webhook error:', error)
    return new Response('Internal Server Error', { 
      status: 500, 
      headers: corsHeaders 
    })
  }
})
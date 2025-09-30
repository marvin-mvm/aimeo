import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FacebookEventData {
  event_name: string;
  event_time: number;
  action_source: string;
  event_source_url: string;
  user_data?: {
    em?: string[];
    ph?: string[];
    fn?: string[];
    ln?: string[];
    ct?: string[];
    st?: string[];
    zp?: string[];
    country?: string[];
    external_id?: string[];
    client_ip_address?: string;
    client_user_agent?: string;
    fbc?: string;
    fbp?: string;
  };
  custom_data?: {
    currency?: string;
    value?: string;
    content_name?: string;
    content_category?: string;
    content_ids?: string[];
    contents?: Array<{
      id: string;
      quantity: number;
      item_price: number;
    }>;
    content_type?: string;
    search_string?: string;
    num_items?: number;
  };
}

interface FacebookPixelRequest {
  event_name: string;
  event_source_url: string;
  user_data?: any;
  custom_data?: any;
  test_event_code?: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const facebookAccessToken = Deno.env.get('FACEBOOK_ACCESS_TOKEN');
    const facebookPixelId = Deno.env.get('FACEBOOK_PIXEL_ID');

    if (!facebookAccessToken || !facebookPixelId) {
      console.error('Facebook credentials not configured');
      return new Response(
        JSON.stringify({ error: 'Facebook credentials not configured' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const requestData: FacebookPixelRequest = await req.json();
    console.log('Received tracking request:', requestData);

    // Add client IP address to user_data
    const clientIpAddress = req.headers.get('cf-connecting-ip') || 
                           req.headers.get('x-forwarded-for') || 
                           req.headers.get('x-real-ip') || 
                           '0.0.0.0';

    const enhancedUserData = {
      ...requestData.user_data,
      client_ip_address: clientIpAddress
    };

    // Prepare the event data
    const eventData: FacebookEventData = {
      event_name: requestData.event_name,
      event_time: Math.floor(Date.now() / 1000),
      action_source: 'website',
      event_source_url: requestData.event_source_url,
      user_data: enhancedUserData,
      custom_data: requestData.custom_data || {}
    };

    // Build the Facebook API URL
    const facebookApiUrl = `https://graph.facebook.com/v18.0/${facebookPixelId}/events?access_token=${facebookAccessToken}`;

    // Prepare the payload
    const payload = {
      data: [eventData]
    };

    // Add test event code if provided (for testing)
    if (requestData.test_event_code) {
      (payload as any).test_event_code = requestData.test_event_code;
    }

    console.log('Sending event to Facebook:', JSON.stringify(payload, null, 2));

    // Send the event to Facebook
    const response = await fetch(facebookApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const responseData = await response.json();
    console.log('Facebook API response:', responseData);

    if (!response.ok) {
      console.error('Facebook API error:', responseData);
      return new Response(
        JSON.stringify({ 
          error: 'Failed to send event to Facebook',
          details: responseData 
        }),
        { 
          status: response.status, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        facebook_response: responseData,
        events_received: responseData.events_received || 1
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error: any) {
    console.error('Error in facebook-pixel function:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error',
        message: error?.message || 'Unknown error' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
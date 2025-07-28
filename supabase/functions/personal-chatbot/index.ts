import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const groqApiKey = Deno.env.get('GROQ_PERSONAL_CHATBOT_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

// Validate that required API keys are available
if (!groqApiKey) {
  console.error('GROQ_PERSONAL_CHATBOT_API_KEY environment variable is not set');
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Helper to get client IP address
function getClientIP(req: Request): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         req.headers.get('x-real-ip') || 
         req.headers.get('cf-connecting-ip') || 
         '127.0.0.1';
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  console.log(`Personal chatbot request: ${req.method} ${req.url}`);
  
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Handle GET requests gracefully
  if (req.method === 'GET') {
    return new Response(JSON.stringify({ 
      error: 'This endpoint requires a POST request with message and profileId in the body',
      method: 'POST',
      required_body: { message: 'string', profileId: 'string' }
    }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ 
      error: `Method ${req.method} not allowed. Only POST requests are supported.` 
    }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    // Check if GROQ API key is available
    if (!groqApiKey) {
      console.error('GROQ API key not configured');
      return new Response(JSON.stringify({ 
        error: 'Chatbot temporarily unavailable. Please contact the profile owner.' 
      }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Safely parse JSON with better error handling
    let requestBody;
    try {
      const bodyText = await req.text();
      console.log('Request body received:', bodyText);
      
      if (!bodyText || bodyText.trim() === '') {
        return new Response(JSON.stringify({ 
          error: 'Request body is empty. Please provide message and profileId.' 
        }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      requestBody = JSON.parse(bodyText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return new Response(JSON.stringify({ 
        error: 'Invalid JSON in request body. Please ensure the body contains valid JSON with message and profileId.' 
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { message, profileId } = requestBody;

    if (!message || !profileId) {
      return new Response(JSON.stringify({ error: 'Message and profileId are required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Personal chatbot request:', { message, profileId });

    const clientIP = getClientIP(req);
    const userAgent = req.headers.get('user-agent') || 'Unknown';

    // First, get the profile UUID and owner from slug if profileId is a slug
    let actualProfileId = profileId;
    
    // Check if profileId is a UUID or slug
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(profileId)) {
      // It's a slug, need to get the UUID
      const { data: profileSlugData, error: slugError } = await supabase
        .from('profiles')
        .select('id')
        .eq('slug', profileId)
        .single();
      
      if (slugError || !profileSlugData) {
        console.error('Error fetching profile by slug:', slugError);
        return new Response(JSON.stringify({ error: 'Profile not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      actualProfileId = profileSlugData.id;
    }

    // Get chatbot settings for this profile
    const { data: settingsData, error: settingsError } = await supabase
      .rpc('get_or_create_chatbot_settings', { profile_uuid: actualProfileId });

    if (settingsError || !settingsData || settingsData.length === 0) {
      console.error('Error fetching chatbot settings:', settingsError);
      return new Response(JSON.stringify({ error: 'Chatbot settings not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const settings = settingsData[0];

    // Check if chatbot is enabled
    if (!settings.enabled) {
      await supabase
        .from('chatbot_usage')
        .insert({
          profile_id: actualProfileId,
          ip_address: clientIP,
          user_agent: userAgent,
          message_length: message.length,
          response_generated: false,
          rate_limited: false,
          credit_consumed: false
        });

      return new Response(JSON.stringify({ 
        error: 'This chatbot is currently disabled by the profile owner.' 
      }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check rate limiting
    const { data: rateLimitCheck, error: rateLimitError } = await supabase
      .rpc('check_rate_limit', { 
        client_ip: clientIP, 
        profile_uuid: actualProfileId, 
        rate_limit: settings.rate_limit_per_hour 
      });

    if (rateLimitError || !rateLimitCheck) {
      console.error('Rate limit check failed:', rateLimitError);
      
      await supabase
        .from('chatbot_usage')
        .insert({
          profile_id: actualProfileId,
          ip_address: clientIP,
          user_agent: userAgent,
          message_length: message.length,
          response_generated: false,
          rate_limited: true,
          credit_consumed: false
        });

      return new Response(JSON.stringify({ 
        error: `Rate limit exceeded. You can send up to ${settings.rate_limit_per_hour} messages per hour to this chatbot.` 
      }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get basic profile info
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('name, surname, bio, user_id')
      .eq('id', actualProfileId)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check credit protection if enabled
    if (settings.credit_protection_enabled) {
      const { data: allocationData, error: allocationError } = await supabase
        .rpc('get_or_create_chatbot_allocation', { p_user_id: profileData.user_id });

      if (allocationError || !allocationData || allocationData.length === 0) {
        console.error('Error checking chatbot allocation:', allocationError);
        
        await supabase
          .from('chatbot_usage')
          .insert({
            profile_id: actualProfileId,
            ip_address: clientIP,
            user_agent: userAgent,
            message_length: message.length,
            response_generated: false,
            rate_limited: false,
            credit_consumed: false
          });

        return new Response(JSON.stringify({ 
          error: 'Chatbot temporarily unavailable due to credit protection.' 
        }), {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const allocation = allocationData[0];
      console.log('Credit protection check:', {
        remaining_credits: allocation.remaining_credits,
        threshold: settings.credit_protection_threshold,
        allocated_credits: allocation.allocated_credits,
        consumed_credits: allocation.consumed_credits
      });
      
      // Fix: Change to < instead of <= to allow usage when remaining_credits equals threshold
      // Also ensure we don't block when there's at least 1 credit available
      if (allocation.remaining_credits < Math.max(1, settings.credit_protection_threshold)) {
        await supabase
          .from('chatbot_usage')
          .insert({
            profile_id: actualProfileId,
            ip_address: clientIP,
            user_agent: userAgent,
            message_length: message.length,
            response_generated: false,
            rate_limited: false,
            credit_consumed: false
          });

        return new Response(JSON.stringify({ 
          error: 'Chatbot temporarily unavailable. The profile owner has enabled credit protection and their credits are running low.' 
        }), {
          status: 503,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Try to consume credits from profile owner
    console.log('Attempting to consume 1 chatbot credit from profile owner:', profileData.user_id);
    
    try {
      const { data: consumeResult, error: consumeError } = await supabase.functions.invoke('chatbot-credit-manager', {
        body: {
          profile_owner_id: profileData.user_id,
          credits_to_consume: 1
        }
      });

      if (consumeError) {
        console.error('Error calling chatbot-credit-manager:', consumeError);
        throw new Error('Credit consumption failed');
      }

      if (!consumeResult?.success) {
        console.log('Credit consumption unsuccessful:', consumeResult);
        throw new Error('Insufficient credits');
      }
    } catch (error) {
      console.error('Error consuming chatbot credits:', error);
      
      await supabase
        .from('chatbot_usage')
        .insert({
          profile_id: actualProfileId,
          ip_address: clientIP,
          user_agent: userAgent,
          message_length: message.length,
          response_generated: false,
          rate_limited: false,
          credit_consumed: false
        });

      return new Response(JSON.stringify({ 
        error: "Chatbot temporarily unavailable. The profile owner needs to allocate more credits for their personal chatbot." 
      }), {
        status: 402,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Successfully consumed 1 chatbot credit from profile owner');

    // Get the profile markdown content
    const { data: markdownData, error: markdownError } = await supabase
      .from('profile_markdown')
      .select('markdown_content')
      .eq('profile_id', actualProfileId)
      .single();

    if (markdownError || !markdownData) {
      console.error('Error fetching markdown:', markdownError);
      return new Response(JSON.stringify({ error: 'No markdown content found for this profile' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const fullName = `${profileData.name} ${profileData.surname || ''}`.trim();
    const markdownContent = markdownData.markdown_content;

    // Call Groq API
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: `You are a personal AI assistant for ${fullName}. You have access to their professional profile information and should answer questions about their work, skills, experience, and background based on the provided context. 

Context about ${fullName}:
${markdownContent}

Instructions:
- Answer questions about ${fullName} based on the provided context
- If asked about something not in the context, politely say you don't have that information
- Keep responses conversational and helpful
- Refer to ${fullName} in third person when talking about them
- If someone asks general questions not about ${fullName}, gently redirect to topics about ${fullName}'s professional background`
          },
          {
            role: 'user',
            content: message
          }
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Groq API error:', errorData);
      return new Response(JSON.stringify({ error: 'Failed to generate response' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    console.log('Generated response for personal chatbot');

    // Log successful usage
    await supabase
      .from('chatbot_usage')
      .insert({
        profile_id: actualProfileId,
        ip_address: clientIP,
        user_agent: userAgent,
        message_length: message.length,
        response_generated: true,
        rate_limited: false,
        credit_consumed: true
      });

    return new Response(JSON.stringify({ response: aiResponse }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in personal-chatbot function:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
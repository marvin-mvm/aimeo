import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: authHeader },
        },
      }
    );

    // Get authenticated user
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Image generation request from user:', user.id);

    const { prompt, inspirationImage, numberOfImages = 1, width = 1024, height = 1024 } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return new Response(JSON.stringify({ error: 'Valid prompt is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validate and sanitize numberOfImages (1-4)
    const imageCount = Math.min(Math.max(1, numberOfImages), 4);

    // Get feature flags
    const { data: flags, error: flagError } = await supabaseClient
      .from('feature_flags')
      .select('flag_key, is_enabled')
      .in('flag_key', [
        'image_generation_enabled',
        'image_generation_unlimited_promo',
        'image_generation_free_limit',
        'image_generation_starter_limit',
        'image_generation_free_enabled',
        'image_generation_starter_enabled'
      ]);

    if (flagError) {
      console.error('Error fetching feature flags:', flagError);
      return new Response(JSON.stringify({ error: 'Configuration error' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const featureFlags = Object.fromEntries(
      (flags || []).map(f => [f.flag_key, f.is_enabled])
    );

    console.log('Feature flags:', featureFlags);

    // Check if feature is enabled
    if (!featureFlags.image_generation_enabled) {
      return new Response(JSON.stringify({ error: 'Image generation feature is currently disabled' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get user tier
    const { data: userCredits, error: creditsError } = await supabaseClient
      .from('user_credits')
      .select('tier')
      .eq('user_id', user.id)
      .single();

    if (creditsError) {
      console.error('Error fetching user tier:', creditsError);
      return new Response(JSON.stringify({ error: 'Failed to check user tier' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userTier = userCredits?.tier || 'free';
    console.log('User tier:', userTier);

    // Check tier-specific feature flag
    const tierFlagKey = userTier === 'free' 
      ? 'image_generation_free_enabled' 
      : 'image_generation_starter_enabled';

    if (!featureFlags[tierFlagKey]) {
      return new Response(JSON.stringify({ 
        error: `Image generation is currently disabled for ${userTier} tier users` 
      }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if promo is active (unlimited mode)
    const isPromoActive = featureFlags.image_generation_unlimited_promo;
    console.log('Promo active:', isPromoActive);

    if (!isPromoActive) {
      // Get or create usage record
      const { data: usageData, error: usageError } = await supabaseClient
        .rpc('get_or_create_image_usage', { p_user_id: user.id });

      if (usageError) {
        console.error('Error getting usage:', usageError);
        return new Response(JSON.stringify({ error: 'Failed to check usage' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const usage = usageData?.[0];
      console.log('Current usage:', usage);

      // Get limit based on tier
      const limitFlagKey = userTier === 'free' 
        ? 'image_generation_free_limit' 
        : 'image_generation_starter_limit';
      
      // Fetch the actual limit value from feature_flags table
      const { data: limitFlag, error: limitError } = await supabaseClient
        .from('feature_flags')
        .select('description')
        .eq('flag_key', limitFlagKey)
        .single();

      if (limitError) {
        console.error('Error fetching limit:', limitError);
      }

      // Parse limit from description (we store it as a number in description)
      // If description is something like "10" or "Monthly limit: 10", extract the number
      const limitMatch = limitFlag?.description?.match(/\d+/);
      const limit = limitMatch ? parseInt(limitMatch[0]) : (userTier === 'free' ? 5 : 20);
      
      console.log('Limit for', userTier, 'tier:', limit);

      // 0 means unlimited
      if (limit !== 0 && usage && usage.credits_used >= limit) {
        return new Response(JSON.stringify({ 
          error: 'Monthly image generation limit reached',
          limit,
          used: usage.credits_used,
          reset_date: usage.reset_date
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Check if generating these images would exceed limit
      if (limit !== 0 && usage && (usage.credits_used + imageCount) > limit) {
        return new Response(JSON.stringify({ 
          error: `Generating ${imageCount} image(s) would exceed your monthly limit`,
          limit,
          used: usage.credits_used,
          remaining: limit - usage.credits_used,
          reset_date: usage.reset_date
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Increment usage by the number of images
      const { error: updateError } = await supabaseClient
        .from('image_generation_usage')
        .update({ 
          credits_used: (usage?.credits_used || 0) + imageCount,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (updateError) {
        console.error('Error updating usage:', updateError);
        // Continue anyway, don't block generation
      }
    }

    // Generate images using Lovable AI
    console.log('Generating', imageCount, 'image(s) with prompt:', prompt);
    console.log('Image size:', width, 'x', height);
    console.log('Has inspiration image:', !!inspirationImage);
    
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY not configured');
    }

    // Generate multiple images by making separate requests
    const imagePromises = Array.from({ length: imageCount }, async (_, index) => {
      console.log(`Generating image ${index + 1} of ${imageCount}...`);
      
      // Build the message content
      const messageContent: any[] = [
        {
          type: 'text',
          text: `${prompt} (Image dimensions: ${width}x${height})`
        }
      ];

      // Add inspiration image if provided
      if (inspirationImage) {
        messageContent.push({
          type: 'image_url',
          image_url: {
            url: inspirationImage // Can be base64 or URL
          }
        });
      }

      const aiResponse = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LOVABLE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-image-preview',
          messages: [
            {
              role: 'user',
              content: messageContent
            }
          ],
          modalities: ['image', 'text']
        }),
      });

      if (!aiResponse.ok) {
        const errorText = await aiResponse.text();
        console.error('AI Gateway error:', aiResponse.status, errorText);
        
        if (aiResponse.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        }
        
        if (aiResponse.status === 402) {
          throw new Error('AI service payment required. Please contact support.');
        }

        throw new Error(`AI Gateway error: ${aiResponse.status} ${errorText}`);
      }

      const aiData = await aiResponse.json();
      const imageUrl = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
      
      if (!imageUrl) {
        console.error('No image URL in response:', aiData);
        throw new Error('Failed to generate image');
      }

      console.log(`Image ${index + 1} generated successfully`);
      return imageUrl;
    });

    // Wait for all images to be generated
    const images = await Promise.all(imagePromises);

    console.log(`All ${images.length} image(s) generated successfully`);

    return new Response(JSON.stringify({ 
      images,
      prompt,
      count: images.length
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (error) {
    console.error('Error in generate-image function:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
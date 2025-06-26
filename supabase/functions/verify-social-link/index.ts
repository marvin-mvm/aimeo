
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { authenticateUser } from "./auth.ts";
import { generateVerificationCode, validateFacebookUrl, sanitizeInput } from "./utils.ts";
import { updateVerificationStatus, setCodeExpiration, logVerificationAttempt } from "./database.ts";
import { performFacebookVerification } from "./verification.ts";
import type { VerificationRequest, VerificationResponse } from "./types.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header required' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const { supabaseClient } = await authenticateUser(authHeader);

    const requestBody = await req.json();
    const { socialLinkId, platform, profileUrl, postUrl, action }: VerificationRequest & { action: string } = requestBody;

    // Input validation
    if (!socialLinkId || !platform || !profileUrl || !action) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: socialLinkId, platform, profileUrl, and action are required' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Sanitize inputs
    const sanitizedProfileUrl = sanitizeInput(profileUrl);
    const sanitizedPostUrl = postUrl ? sanitizeInput(postUrl) : null;
    const sanitizedPlatform = sanitizeInput(platform);

    console.log(`Processing ${action} for ${sanitizedPlatform}: Profile=${sanitizedProfileUrl}, Post=${sanitizedPostUrl}`);

    if (sanitizedPlatform !== 'Facebook') {
      return new Response(
        JSON.stringify({ 
          error: 'Platform not supported',
          message: 'Verification is currently only available for Facebook profiles. Support for other platforms coming soon.'
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    // Validate profile URL
    if (!validateFacebookUrl(sanitizedProfileUrl)) {
      await logVerificationAttempt(supabaseClient, socialLinkId, '', 'failed', 'Invalid profile URL format');
      return new Response(
        JSON.stringify({ 
          error: 'Invalid URL',
          message: 'Invalid Facebook profile URL format. Please ensure the URL starts with https://facebook.com/'
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (action === 'generate_code') {
      // Generate verification code
      const verificationCode = generateVerificationCode();
      
      try {
        // Store the code and set expiration
        await updateVerificationStatus(supabaseClient, socialLinkId, 'code_generated', verificationCode);
        await setCodeExpiration(supabaseClient, socialLinkId);
        await logVerificationAttempt(supabaseClient, socialLinkId, verificationCode, 'code_generated');

        console.log(`Verification code generated for link ${socialLinkId}: ${verificationCode}`);

        const response: VerificationResponse = {
          status: 'code_generated',
          verification_code: verificationCode,
          message: `Verification code generated: "${verificationCode}". Please add this code as a comment on your public Facebook post.`
        };

        return new Response(
          JSON.stringify(response),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );

      } catch (error) {
        console.error('Code generation error:', error);
        await logVerificationAttempt(supabaseClient, socialLinkId, verificationCode, 'failed', error.message);
        
        return new Response(
          JSON.stringify({ 
            error: 'Code generation failed',
            message: 'Failed to generate verification code. Please try again later.'
          }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

    } else if (action === 'verify') {
      // Verify the code
      if (!sanitizedPostUrl) {
        return new Response(
          JSON.stringify({ 
            error: 'Missing post URL',
            message: 'Post URL is required for verification'
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      if (!validateFacebookUrl(sanitizedPostUrl)) {
        await logVerificationAttempt(supabaseClient, socialLinkId, '', 'failed', 'Invalid post URL format');
        return new Response(
          JSON.stringify({ 
            error: 'Invalid post URL',
            message: 'Invalid Facebook post URL format. Please ensure the URL is correct.'
          }),
          { 
            status: 400, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

      try {
        // Get the verification code from the database
        const { data: linkData, error: linkError } = await supabaseClient
          .from('social_links')
          .select('verification_code')
          .eq('id', socialLinkId)
          .single();

        if (linkError || !linkData || !linkData.verification_code) {
          return new Response(
            JSON.stringify({ 
              error: 'No verification code found',
              message: 'Please generate a verification code first.'
            }),
            { 
              status: 400, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        // Update status to pending and start background verification
        await updateVerificationStatus(supabaseClient, socialLinkId, 'pending', linkData.verification_code);
        await logVerificationAttempt(supabaseClient, socialLinkId, linkData.verification_code, 'pending');

        // Start background verification process
        EdgeRuntime.waitUntil(performFacebookVerification(
          supabaseClient, 
          socialLinkId, 
          sanitizedProfileUrl, 
          sanitizedPostUrl, 
          linkData.verification_code
        ));

        console.log(`Verification started for link ${socialLinkId}`);

        const response: VerificationResponse = {
          status: 'pending',
          verification_code: linkData.verification_code,
          message: `Verification initiated. We're checking for verification code "${linkData.verification_code}" in your post comment. This may take a few minutes.`
        };

        return new Response(
          JSON.stringify(response),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );

      } catch (error) {
        console.error('Verification start error:', error);
        await logVerificationAttempt(supabaseClient, socialLinkId, '', 'failed', error.message);
        
        return new Response(
          JSON.stringify({ 
            error: 'Verification failed',
            message: 'Failed to start verification process. Please try again later.'
          }),
          { 
            status: 500, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );
      }

    } else {
      return new Response(
        JSON.stringify({ 
          error: 'Invalid action',
          message: 'Action must be either "generate_code" or "verify"'
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

  } catch (error) {
    console.error('Function error:', error);
    
    if (error.message === 'Unauthorized') {
      return new Response(
        JSON.stringify({ error: 'Unauthorized access. Please log in and try again.' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Internal server error. Please try again later.' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

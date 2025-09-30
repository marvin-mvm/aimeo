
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

    const { supabaseClient, user } = await authenticateUser(authHeader);
    console.log('Authenticated user:', user.id);

    const requestBody = await req.json();
    const { socialLinkId, platform, profileUrl, postUrl, action }: VerificationRequest & { action: string } = requestBody;

    console.log('Request received:', { socialLinkId, platform, profileUrl, postUrl, action, userId: user.id });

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

    // First, let's check if the social link exists at all
    console.log('Checking if social link exists:', socialLinkId);
    const { data: socialLinkCheck, error: socialLinkError } = await supabaseClient
      .from('social_links')
      .select('id, profile_id, platform, url')
      .eq('id', socialLinkId);

    console.log('Social link check result:', { socialLinkCheck, socialLinkError });

    if (socialLinkError) {
      console.error('Error checking social link:', socialLinkError);
      return new Response(
        JSON.stringify({ error: 'Database error while checking social link' }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    if (!socialLinkCheck || socialLinkCheck.length === 0) {
      console.error('Social link not found with ID:', socialLinkId);
      return new Response(
        JSON.stringify({ error: 'Social link not found. Please refresh the page and try again.' }),
        { 
          status: 404, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const socialLink = socialLinkCheck[0];
    console.log('Found social link:', socialLink);

    // Now verify the profile belongs to the authenticated user
    const { data: profileOwnership, error: profileError } = await supabaseClient
      .from('profiles')
      .select('user_id')
      .eq('id', socialLink.profile_id)
      .single();

    console.log('Profile ownership check:', { profileOwnership, profileError });

    if (profileError || !profileOwnership || profileOwnership.user_id !== user.id) {
      console.error('Profile ownership verification failed:', { profileError, profileOwnership, expectedUserId: user.id });
      return new Response(
        JSON.stringify({ error: 'Access denied: Social link does not belong to authenticated user' }),
        { 
          status: 403, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    console.log('Ownership verified for user:', user.id, 'social link:', socialLinkId);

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
      // Non-blocking log attempt
      logVerificationAttempt(supabaseClient, socialLinkId, '', 'failed', 'Invalid profile URL format').catch(err => 
        console.error('Failed to log verification attempt:', err)
      );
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
        console.log(`Attempting to update social link ${socialLinkId} with code: ${verificationCode}`);
        
        // Use a more robust update with explicit transaction-like behavior
        const updateData = {
          verification_status: 'code_generated',
          verification_code: verificationCode,
          code_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        };

        const { data: updateResult, error: updateError } = await supabaseClient
          .from('social_links')
          .update(updateData)
          .eq('id', socialLinkId)
          .select('verification_code, verification_status');

        if (updateError) {
          console.error('Database update error:', updateError);
          throw new Error(`Failed to update social link: ${updateError.message}`);
        }

        console.log(`Database update successful for link ${socialLinkId}:`, updateResult);

        // Verify the update was successful by checking the returned data
        if (!updateResult || updateResult.length === 0) {
          console.error('No data returned from update operation');
          throw new Error('Update operation did not return expected data');
        }

        const updatedLink = updateResult[0];
        if (updatedLink.verification_code !== verificationCode || updatedLink.verification_status !== 'code_generated') {
          console.error('Update verification failed:', { 
            expected: { code: verificationCode, status: 'code_generated' },
            actual: updatedLink 
          });
          throw new Error('Database update verification failed');
        }

        console.log(`Database update verified successfully for link ${socialLinkId}`);

        // Non-blocking log attempt
        logVerificationAttempt(supabaseClient, socialLinkId, verificationCode, 'code_generated').catch(err => 
          console.error('Failed to log verification attempt:', err)
        );

        const response: VerificationResponse = {
          status: 'code_generated',
          verification_code: verificationCode,
          message: `Verification code generated: "${verificationCode}". Please add this code as a comment on your public Facebook post. Note: Due to Facebook's security measures, automated verification may not always work.`
        };

        return new Response(
          JSON.stringify(response),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );

      } catch (error) {
        console.error('Code generation error:', error);
        // Non-blocking log attempt
        logVerificationAttempt(supabaseClient, socialLinkId, verificationCode, 'failed', (error as any)?.message || 'Unknown error').catch(err => 
          console.error('Failed to log verification attempt:', err)
        );
        
        return new Response(
          JSON.stringify({ 
            error: 'Code generation failed',
            message: `Failed to generate verification code: ${(error as any)?.message || 'Unknown error'}`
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
        // Non-blocking log attempt
        logVerificationAttempt(supabaseClient, socialLinkId, '', 'failed', 'Invalid post URL format').catch(err => 
          console.error('Failed to log verification attempt:', err)
        );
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
        console.log(`Fetching verification code for social link: ${socialLinkId}`);
        
        // Get the verification code from the database with better error handling
        const { data: linkData, error: linkError } = await supabaseClient
          .from('social_links')
          .select('verification_code, verification_status')
          .eq('id', socialLinkId)
          .single();

        console.log('Database query result:', { linkData, linkError });

        if (linkError) {
          console.error('Database error:', linkError);
          return new Response(
            JSON.stringify({ 
              error: 'Database error',
              message: 'Failed to retrieve verification code from database.'
            }),
            { 
              status: 500, 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
            }
          );
        }

        if (!linkData || !linkData.verification_code) {
          console.log('No verification code found in database for link:', socialLinkId);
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

        console.log(`Found verification code: ${linkData.verification_code}`);

        // Update status to pending and start background verification
        const { error: pendingUpdateError } = await supabaseClient
          .from('social_links')
          .update({ verification_status: 'pending' })
          .eq('id', socialLinkId);

        if (pendingUpdateError) {
          console.error('Failed to update status to pending:', pendingUpdateError);
          throw new Error(`Failed to update verification status: ${pendingUpdateError.message}`);
        }

        // Non-blocking log attempt
        logVerificationAttempt(supabaseClient, socialLinkId, linkData.verification_code, 'pending').catch(err => 
          console.error('Failed to log verification attempt:', err)
        );

        // Start background verification process
        // Schedule Facebook verification in the background
        setTimeout(() => performFacebookVerification(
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
          message: `Verification initiated. We're checking for verification code "${linkData.verification_code}" in your post comment. Note: Facebook's security measures may prevent automated verification. If this fails, please contact support for manual review.`
        };

        return new Response(
          JSON.stringify(response),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        );

      } catch (error) {
        console.error('Verification start error:', error);
        // Non-blocking log attempt
        logVerificationAttempt(supabaseClient, socialLinkId, '', 'failed', (error as any)?.message || 'Unknown error').catch(err => 
          console.error('Failed to log verification attempt:', err)
        );
        
        return new Response(
          JSON.stringify({ 
            error: 'Verification failed',
            message: `Failed to start verification process: ${(error as any)?.message || 'Unknown error'}`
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
    
    if ((error as any)?.message === 'Unauthorized') {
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

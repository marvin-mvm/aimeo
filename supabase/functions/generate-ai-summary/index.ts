
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get user's complete profile data (including work_description for AI context)
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select(`
        name,
        bio,
        work_description,
        social_links (platform, url),
        projects (title, description)
      `)
      .eq('user_id', user.id)
      .single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Prepare comprehensive data for AI summary (now including ALL relevant fields)
    const socialLinksText = profile.social_links && profile.social_links.length > 0
      ? profile.social_links.map((link: any) => `${link.platform}: ${link.url}`).join(', ')
      : 'No social links provided';

    const projectsText = profile.projects && profile.projects.length > 0
      ? profile.projects.map((project: any) => `${project.title} - ${project.description}`).join('. ')
      : 'No projects provided';

    const profileContext = `
Name: ${profile.name || 'Not provided'}
Work Description: ${profile.work_description || 'Not provided'}
About You: ${profile.bio || 'Not provided'}
Social & Business Links: ${socialLinksText}
Projects & Work: ${projectsText}
    `.trim();

    console.log('Profile context being sent to AI:', profileContext);

    // Generate AI summary using Groq
    const groqApiKey = Deno.env.get('GROQ_API_KEY');
    if (!groqApiKey) {
      return new Response(JSON.stringify({ error: 'Groq API key not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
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
            content: 'You are an AI assistant that generates short, professional summaries based only on the exact details provided in a user\'s profile. Your task is to write a concise, professional summary in 2–3 sentences, with a maximum length of 500 characters including spaces. Do not infer experience level, project history, or skills that are not explicitly mentioned. Do not use general claims such as "experienced," "expertise," or "various projects" unless those exact words are used in the profile. Do not add terms like "showcasing" or "demonstrating" unless stated. Use only the information found in the fields "Work Description," "Projects & Works," "Social & Business Links," or "About You." Begin the summary directly without using introductory phrases like "This is a summary of..." For example, if the profile states: Name: Danny Ray Man, Work Description: Computer Engineer, About You: Love to develop games — the output should be: "Danny Ray Man is a computer engineer who loves to develop games." Keep the tone professional, clear, and respectful.'
          },
          {
            role: 'user',
            content: `Create a professional summary for this profile:\n\n${profileContext}`
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      }),
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error:', errorText);
      return new Response(JSON.stringify({ error: 'Failed to generate AI summary' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const groqData = await groqResponse.json();
    let aiSummary = groqData.choices[0].message.content.trim();

    // Limit to 500 characters including spaces
    if (aiSummary.length > 500) {
      aiSummary = aiSummary.substring(0, 497) + '...';
    }

    console.log('Generated AI summary:', aiSummary);

    // Update profile with AI summary
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ ai_summary: aiSummary })
      .eq('user_id', user.id);

    if (updateError) {
      console.error('Error updating profile with AI summary:', updateError);
      return new Response(JSON.stringify({ error: 'Failed to save AI summary' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      aiSummary: aiSummary 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: any) {
    console.error('Error generating AI summary:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

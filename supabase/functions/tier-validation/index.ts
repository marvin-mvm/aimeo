import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface TierLimits {
  maxProducts: number;
  maxServices: number;
  maxLinks: number;
  maxAnalyzedLinks: number;
  maxOffers: number;
  maxAsks: number;
  maxProjects: number;
  canUseFAQ: boolean;
}

// Tier Configuration Constants - matches frontend config
const TIER_CONFIGS: Record<string, TierLimits> = {
  free: {
    maxProducts: 3,
    maxServices: 3,
    maxLinks: 1,
    maxAnalyzedLinks: 1,
    maxOffers: 0,
    maxAsks: 0,
    maxProjects: 0,
    canUseFAQ: false,
  },
  starter: {
    maxProducts: 30,
    maxServices: 20,
    maxLinks: 999999, // Infinity equivalent
    maxAnalyzedLinks: 2,
    maxOffers: 5,
    maxAsks: 5,
    maxProjects: 30,
    canUseFAQ: true,
  },
  paid: {
    maxProducts: 999999, // Infinity equivalent
    maxServices: 999999,
    maxLinks: 999999,
    maxAnalyzedLinks: 999999,
    maxOffers: 999999,
    maxAsks: 999999,
    maxProjects: 999999,
    canUseFAQ: true,
  },
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) {
      console.log('Auth error:', authError);
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { action, profileId } = await req.json();
    
    // Get user's tier from credits
    const { data: creditsData } = await supabase
      .from('user_credits')
      .select('tier')
      .eq('user_id', user.id)
      .single();

    const tier = creditsData?.tier || 'free';
    
    // Get tier limits from configuration
    const tierLimits: TierLimits = TIER_CONFIGS[tier] || TIER_CONFIGS.free;

    // Helper functions
    const getCount = async (table: string, profileId: string) => {
      const { count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId)
        .eq('is_active', true);
      return count || 0;
    };

    const getAnalyzedLinkCount = async (profileId: string) => {
      const { count } = await supabase
        .from('links')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', profileId)
        .not('scraped_at', 'is', null)
        .or('content_analysis.not.is.null,scraped_content.not.is.null');
      return count || 0;
    };

    // Validate based on action type
    switch (action) {
      case 'addProduct':
        const currentCount = await getCount('products', profileId);
        return new Response(JSON.stringify({
          isAllowed: currentCount < tierLimits.maxProducts,
          reason: currentCount >= tierLimits.maxProducts 
            ? `You've reached your limit of ${tierLimits.maxProducts === 999999 ? 'unlimited' : tierLimits.maxProducts} products. ${tierLimits.maxProducts === 999999 ? '' : 'Upgrade to add more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'addService':
        const serviceCount = await getCount('services', profileId);
        return new Response(JSON.stringify({
          isAllowed: serviceCount < tierLimits.maxServices,
          reason: serviceCount >= tierLimits.maxServices 
            ? `You've reached your limit of ${tierLimits.maxServices === 999999 ? 'unlimited' : tierLimits.maxServices} services. ${tierLimits.maxServices === 999999 ? '' : 'Upgrade to add more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'addLink':
        const linkCount = await getCount('links', profileId);
        return new Response(JSON.stringify({
          isAllowed: linkCount < tierLimits.maxLinks,
          reason: linkCount >= tierLimits.maxLinks 
            ? `You've reached your limit of ${tierLimits.maxLinks === 999999 ? 'unlimited' : tierLimits.maxLinks} links. ${tierLimits.maxLinks === 999999 ? '' : 'Upgrade to add more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'addOffer':
        const offerCount = await getCount('offers', profileId);
        return new Response(JSON.stringify({
          isAllowed: tierLimits.maxOffers > 0 && offerCount < tierLimits.maxOffers,
          reason: tierLimits.maxOffers === 0
            ? `${tier === 'free' ? 'Free' : tier === 'starter' ? 'Starter' : 'Pro'} users cannot add offers. Upgrade to create offers.`
            : offerCount >= tierLimits.maxOffers
            ? `You've reached your limit of ${tierLimits.maxOffers === 999999 ? 'unlimited' : tierLimits.maxOffers} offers. ${tierLimits.maxOffers === 999999 ? '' : 'Upgrade to add more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'addAsk':
        const askCount = await getCount('asks', profileId);
        return new Response(JSON.stringify({
          isAllowed: tierLimits.maxAsks > 0 && askCount < tierLimits.maxAsks,
          reason: tierLimits.maxAsks === 0
            ? `${tier === 'free' ? 'Free' : tier === 'starter' ? 'Starter' : 'Pro'} users cannot add asks. Upgrade to create asks.`
            : askCount >= tierLimits.maxAsks
            ? `You've reached your limit of ${tierLimits.maxAsks === 999999 ? 'unlimited' : tierLimits.maxAsks} asks. ${tierLimits.maxAsks === 999999 ? '' : 'Upgrade to add more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'addProject':
        const projectCount = await getCount('projects', profileId);
        return new Response(JSON.stringify({
          isAllowed: tierLimits.maxProjects > 0 && projectCount < tierLimits.maxProjects,
          reason: tierLimits.maxProjects === 0
            ? `${tier === 'free' ? 'Free' : tier === 'starter' ? 'Starter' : 'Pro'} users cannot add projects. Upgrade to showcase projects.`
            : projectCount >= tierLimits.maxProjects
            ? `You've reached your limit of ${tierLimits.maxProjects === 999999 ? 'unlimited' : tierLimits.maxProjects} projects. ${tierLimits.maxProjects === 999999 ? '' : 'Upgrade to add more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'useFAQ':
        return new Response(JSON.stringify({
          isAllowed: tierLimits.canUseFAQ,
          reason: !tierLimits.canUseFAQ 
            ? `${tier === 'free' ? 'Free' : tier === 'starter' ? 'Starter' : 'Pro'} users cannot use the FAQ section. Upgrade to add your custom FAQ.`
            : '',
          tier
        }), { headers: corsHeaders });

      case 'analyzeLink':
        const analyzedLinkCount = await getAnalyzedLinkCount(profileId);
        return new Response(JSON.stringify({
          isAllowed: analyzedLinkCount < tierLimits.maxAnalyzedLinks,
          reason: analyzedLinkCount >= tierLimits.maxAnalyzedLinks 
            ? `You've reached your limit of ${tierLimits.maxAnalyzedLinks === 999999 ? 'unlimited' : tierLimits.maxAnalyzedLinks} analyzed links. ${tierLimits.maxAnalyzedLinks === 999999 ? '' : 'Upgrade to analyze more.'}`
            : '',
          tier
        }), { headers: corsHeaders });

      default:
        return new Response(JSON.stringify({
          isAllowed: false,
          reason: 'Unknown action',
          tier
        }), { headers: corsHeaders });
    }


  } catch (error) {
    console.error('Tier validation error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
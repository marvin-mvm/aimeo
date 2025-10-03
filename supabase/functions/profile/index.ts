const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Simple in-memory rate limiting (resets on function restart)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 30; // 30 requests per minute per IP

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const userRequests = rateLimitMap.get(ip) || [];
  
  // Remove old requests outside the window
  const validRequests = userRequests.filter((timestamp: number) => now - timestamp < RATE_LIMIT_WINDOW);
  
  if (validRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }
  
  validRequests.push(now);
  rateLimitMap.set(ip, validRequests);
  return true;
}

function formatProfileForLLM(profileData: any): string {
  const profile = profileData;
  let markdown = `# Professional Profile: ${profile.name}${profile.surname ? ' ' + profile.surname : ''}\n\n`;
  
  if (profile.nickname) {
    markdown += `**Also known as:** ${profile.nickname}\n\n`;
  }
  
  if (profile.bio) {
    markdown += `## About\n${profile.bio}\n\n`;
  }
  
  if (profile.ai_summary) {
    markdown += `## AI-Generated Summary\n${profile.ai_summary}\n\n`;
  }
  
  // Personal Details
  markdown += `## Personal Details\n`;
  if (profile.country) markdown += `- **Country:** ${profile.country}\n`;
  if (profile.age) markdown += `- **Age:** ${profile.age}\n`;
  markdown += `- **Points:** ${profile.points}\n`;
  markdown += `- **Profile URL:** https://aimeo.ai/profile/${profile.slug || profile.id}\n\n`;
  
  // Projects
  if (profile.projects && profile.projects.length > 0) {
    markdown += `## Projects (${profile.projects.length})\n`;
    profile.projects.forEach((project: any, index: number) => {
      markdown += `### ${index + 1}. ${project.title}\n`;
      if (project.description) markdown += `${project.description}\n`;
      if (project.image_url) markdown += `*Image: ${project.image_url}*\n`;
      markdown += '\n';
    });
  }
  
  // Products
  if (profile.products && profile.products.length > 0) {
    markdown += `## Products & Services for Sale (${profile.products.length})\n`;
    profile.products.forEach((product: any, index: number) => {
      markdown += `### ${index + 1}. ${product.title}\n`;
      if (product.description) markdown += `${product.description}\n`;
      if (product.price) markdown += `**Price:** ${product.price} ${product.currency || 'USD'}\n`;
      if (product.external_link) markdown += `**Link:** ${product.external_link}\n`;
      markdown += '\n';
    });
  }
  
  // Services
  if (profile.services && profile.services.length > 0) {
    markdown += `## Professional Services (${profile.services.length})\n`;
    profile.services.forEach((service: any, index: number) => {
      markdown += `### ${index + 1}. ${service.title}\n`;
      if (service.description) markdown += `${service.description}\n`;
      if (service.price) markdown += `**Price:** ${service.price} ${service.currency || 'USD'}\n`;
      if (service.external_link) markdown += `**Link:** ${service.external_link}\n`;
      markdown += '\n';
    });
  }
  
  // Offers
  if (profile.offers && profile.offers.length > 0) {
    markdown += `## What They Offer (${profile.offers.length})\n`;
    profile.offers.forEach((offer: any, index: number) => {
      markdown += `### ${index + 1}. ${offer.text}\n`;
      if (offer.contact_link) markdown += `**Contact:** ${offer.contact_link}\n`;
      markdown += '\n';
    });
  }
  
  // Asks
  if (profile.asks && profile.asks.length > 0) {
    markdown += `## What They're Looking For (${profile.asks.length})\n`;
    profile.asks.forEach((ask: any, index: number) => {
      markdown += `### ${index + 1}. ${ask.text}\n`;
      if (ask.contact_link) markdown += `**Contact:** ${ask.contact_link}\n`;
      markdown += '\n';
    });
  }
  
  // Social Links
  if (profile.social_links && profile.social_links.length > 0) {
    markdown += `## Social Media & Professional Links\n`;
    profile.social_links.forEach((link: any) => {
      const status = link.verification_status === 'verified' ? ' ✓' : '';
      markdown += `- **${link.platform}${status}:** ${link.url}\n`;
    });
    markdown += '\n';
  }
  
  // Portfolio Links
  if (profile.links && profile.links.length > 0) {
    markdown += `## Portfolio & Professional Links (${profile.links.length})\n`;
    profile.links.forEach((link: any, index: number) => {
      markdown += `### ${index + 1}. ${link.title || 'Untitled Link'}\n`;
      markdown += `**URL:** ${link.url}\n`;
      if (link.description) markdown += `**Description:** ${link.description}\n`;
      if (link.scraped_content && link.scraped_content.length > 100) {
        markdown += `**Content Preview:** ${link.scraped_content.substring(0, 200)}...\n`;
      }
      markdown += '\n';
    });
  }
  
  markdown += `---\n*Generated on ${new Date().toISOString()} | Visit https://aimeo.ai for more profiles*`;
  
  return markdown;
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get client IP for rate limiting
    const clientIP = req.headers.get('x-forwarded-for') || 
                     req.headers.get('x-real-ip') || 
                     'unknown';
    
    // Check rate limit
    if (!checkRateLimit(clientIP)) {
      return new Response(
        JSON.stringify({ 
          error: 'Rate limit exceeded', 
          message: 'Too many requests. Please try again later.',
          limit: `${RATE_LIMIT_MAX_REQUESTS} requests per minute`
        }), 
        {
          status: 429,
          headers: { 
            ...corsHeaders, 
            'Content-Type': 'application/json',
            'Retry-After': '60'
          },
        }
      );
    }

    const url = new URL(req.url);
    const format = url.searchParams.get('format') || 'json';
    
    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.50.2');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Handle POST requests (from client-side invocation)
    if (req.method === 'POST') {
      const body = await req.json();
      
      // Handle list public profiles request
      if (body.action === 'list_public_profiles') {
        const limit = body.limit || 12;
        
        const { data: profiles, error } = await supabase
          .from('profiles')
          .select(`
            id, name, surname, nickname, bio, country, points, ai_summary, slug, created_at, avatar_url
          `)
          .eq('is_public', true)
          .order('created_at', { ascending: false })
          .limit(limit);
          
        if (error) {
          throw error;
        }
        
        // Get counts for each profile
        const profilesWithCounts = await Promise.all(
          (profiles || []).map(async (profile) => {
            const [projectsResponse, linksResponse] = await Promise.all([
              supabase.from('projects').select('id', { count: 'exact' }).eq('profile_id', profile.id),
              supabase.from('social_links').select('id', { count: 'exact' }).eq('profile_id', profile.id)
            ]);
            
            return {
              ...profile,
              project_count: projectsResponse.count || 0,
              social_links_count: linksResponse.count || 0
            };
          })
        );
        
        return new Response(JSON.stringify({ profiles: profilesWithCounts }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
      
      // Handle specific profile request
      if (body.profile_identifier) {
        const profileIdentifier = body.profile_identifier;
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profileIdentifier);
        
        let profileQuery = supabase
          .from('profiles')
          .select(`
            id, name, surname, nickname, bio, country, age, points, ai_summary, slug, created_at, avatar_url, user_id, is_public, menu_visibility
          `);

        if (isUUID) {
          profileQuery = profileQuery.eq('id', profileIdentifier);
        } else {
          profileQuery = profileQuery.eq('slug', profileIdentifier);
        }

        const { data: profile, error: profileError } = await profileQuery.maybeSingle();

        if (profileError) {
          throw profileError;
        }

        if (!profile) {
          return new Response(
            JSON.stringify({ error: 'Profile not found' }), 
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Check if requester is the profile owner
        let isOwner = false;
        const authHeader = req.headers.get('authorization');
        if (authHeader) {
          try {
            const token = authHeader.replace('Bearer ', '');
            const { data: { user }, error: authError } = await supabase.auth.getUser(token);
            if (!authError && user && user.id === profile.user_id) {
              isOwner = true;
            }
          } catch (error) {
            console.error('Error verifying user:', error);
          }
        }

        // If profile is not public and requester is not the owner, deny access
        if (!profile.is_public && !isOwner) {
          return new Response(
            JSON.stringify({ error: 'This profile is private' }), 
            { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Fetch related data
        const [
          { data: projects },
          { data: socialLinks },
          { data: products },
          { data: services },
          { data: asks },
          { data: offers },
          { data: links }
        ] = await Promise.all([
          supabase.from('projects').select('id, title, description, image_url').eq('profile_id', profile.id),
          supabase.from('social_links').select('id, platform, url, verification_status').eq('profile_id', profile.id),
          supabase.from('products').select('id, title, description, price, currency, image_url, external_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
          supabase.from('services').select('id, title, description, price, currency, image_url, external_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
          supabase.from('asks').select('id, text, cover_photo_url, contact_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
          supabase.from('offers').select('id, text, cover_photo_url, contact_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
          supabase.from('links').select('id, url, title, description, scraped_content').eq('profile_id', profile.id)
        ]);

        const profileData = {
          ...profile,
          projects: projects || [],
          social_links: socialLinks || [],
          products: products || [],
          services: services || [],
          asks: asks || [],
          offers: offers || [],
          links: links || []
        };

        return new Response(JSON.stringify(profileData), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }
    }

    // Handle GET requests (original functionality for direct URL access)
    const pathSegments = url.pathname.split('/').filter(Boolean);
    const profileIdentifier = pathSegments[pathSegments.length - 1];
    
    if (!profileIdentifier) {
      return new Response(
        JSON.stringify({ error: 'Profile identifier is required' }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if identifier is UUID or slug
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profileIdentifier);
    
    // Fetch profile data
    let profileQuery = supabase
      .from('profiles')
      .select(`
        id, name, surname, nickname, bio, country, age, points, ai_summary, slug, created_at, user_id, is_public, menu_visibility
      `);

    if (isUUID) {
      profileQuery = profileQuery.eq('id', profileIdentifier);
    } else {
      profileQuery = profileQuery.eq('slug', profileIdentifier);
    }

    const { data: profile, error: profileError } = await profileQuery.maybeSingle();

    if (profileError) {
      console.error('Profile fetch error:', profileError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch profile' }), 
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!profile) {
      return new Response(
        JSON.stringify({ error: 'Profile not found' }), 
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if requester is the profile owner
    let isOwner = false;
    const authHeader = req.headers.get('authorization');
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (!authError && user && user.id === profile.user_id) {
          isOwner = true;
        }
      } catch (error) {
        console.error('Error verifying user:', error);
      }
    }

    // If profile is not public and requester is not the owner, deny access
    if (!profile.is_public && !isOwner) {
      return new Response(
        JSON.stringify({ error: 'This profile is private' }), 
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch related data in parallel
    const [
      { data: projects },
      { data: socialLinks },
      { data: products },
      { data: services },
      { data: asks },
      { data: offers },
      { data: links }
    ] = await Promise.all([
      supabase.from('projects').select('id, title, description, image_url').eq('profile_id', profile.id),
      supabase.from('social_links').select('id, platform, url, verification_status').eq('profile_id', profile.id),
      supabase.from('products').select('id, title, description, price, currency, image_url, external_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
      supabase.from('services').select('id, title, description, price, currency, image_url, external_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
      supabase.from('asks').select('id, text, cover_photo_url, contact_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
      supabase.from('offers').select('id, text, cover_photo_url, contact_link, is_active').eq('profile_id', profile.id).eq('is_active', true),
      supabase.from('links').select('id, url, title, description, scraped_content').eq('profile_id', profile.id)
    ]);

    // Construct the complete profile response
    const profileData = {
      id: profile.id,
      name: profile.name,
      surname: profile.surname,
      nickname: profile.nickname,
      bio: profile.bio,
      country: profile.country,
      age: profile.age,
      points: profile.points,
      ai_summary: profile.ai_summary,
      slug: profile.slug,
      created_at: profile.created_at,
      projects: projects || [],
      social_links: socialLinks || [],
      products: products || [],
      services: services || [],
      asks: asks || [],
      offers: offers || [],
      links: links || []
    };

    // Return formatted response based on requested format
    if (format === 'json') {
      return new Response(JSON.stringify(profileData, null, 2), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Cache-Control': 'public, max-age=300, s-maxage=600',
        },
      });
    } else {
      // Default to markdown format for LLM consumption
      const markdownContent = formatProfileForLLM(profileData);
      
      return new Response(markdownContent, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=300, s-maxage=600',
        },
      });
    }

  } catch (error) {
    console.error('Error in profile function:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        details: (error as any)?.message || 'Unknown error' 
      }), 
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
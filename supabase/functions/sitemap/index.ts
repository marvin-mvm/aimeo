import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Generating sitemap...');

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Base URL for the site
    const baseUrl = 'https://aimeo.ai';

    // Static pages with their priorities and change frequencies
    const staticPages = [
      { url: '', priority: '1.0', changefreq: 'daily' }, // Homepage
      { url: '/landing', priority: '0.9', changefreq: 'weekly' },
      { url: '/ecom', priority: '0.8', changefreq: 'weekly' },
      { url: '/aimeo-markdowns', priority: '0.9', changefreq: 'daily' },
      { url: '/ai-summaries', priority: '0.6', changefreq: 'never' }, // Legacy URL for redirects
      { url: '/search', priority: '0.7', changefreq: 'daily' },
      { url: '/auth', priority: '0.3', changefreq: 'monthly' },
    ];


    // Get total count of profiles for pagination calculation
    const { count: totalProfiles } = await supabase
      .from('profile_markdown')
      .select('*', { count: 'exact', head: true });

    // Generate paginated URLs for aimeo-markdowns
    const profilesPerPage = 50;
    const totalPages = Math.ceil((totalProfiles || 0) / profilesPerPage);
    const paginatedPages = [];
    
    for (let page = 1; page <= Math.min(totalPages, 100); page++) { // Limit to 100 pages for sitemap size
      paginatedPages.push({
        url: `/aimeo-markdowns?page=${page}`,
        priority: page === 1 ? '0.9' : '0.7',
        changefreq: 'daily'
      });
    }

    // Fetch all profiles with slugs for dynamic URLs
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('slug, updated_at')
      .not('slug', 'is', null)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error fetching profiles:', error);
      throw error;
    }

    console.log(`Found ${profiles?.length || 0} profiles with slugs`);

    // Generate XML sitemap
    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    // Add static pages
    for (const page of staticPages) {
      sitemap += `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    }


    // Add paginated aimeo-markdowns pages
    for (const page of paginatedPages) {
      sitemap += `
  <url>
    <loc>${baseUrl}${page.url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    }

    // Add dynamic profile pages
    if (profiles && profiles.length > 0) {
      for (const profile of profiles) {
        if (profile.slug) {
          const lastmod = profile.updated_at 
            ? new Date(profile.updated_at).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0];

          sitemap += `
  <url>
    <loc>${baseUrl}/profile/${profile.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`;
        }
      }
    }

    sitemap += `
</urlset>`;

    console.log('Sitemap generated successfully');

    return new Response(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        ...corsHeaders,
      },
    });

  } catch (error) {
    console.error('Error generating sitemap:', error);
    
    return new Response(
      JSON.stringify({ error: 'Failed to generate sitemap' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
});
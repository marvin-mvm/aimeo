const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Simple in-memory rate limiting (resets on function restart)
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW = 60000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 20; // 20 requests per minute per IP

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
    let page = parseInt(url.searchParams.get('page') || '1');
    let limit = parseInt(url.searchParams.get('limit') || '50');
    
    // Also check request body for parameters (for React requests)
    let isCrawler = false;
    if (req.method === 'POST') {
      try {
        const body = await req.json();
        if (body.page) page = parseInt(body.page);
        if (body.limit) limit = parseInt(body.limit);
        if (body.crawler) isCrawler = body.crawler;
      } catch (e) {
        // Ignore JSON parsing errors, use URL params
      }
    }
    
    const offset = (page - 1) * limit;

    // Create Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2.50.2');
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get total count for pagination
    const { count } = await supabase
      .from('profile_markdown')
      .select('*', { count: 'exact', head: true });

    const totalCount = count || 0;
    const totalPages = Math.ceil(totalCount / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    // Fetch profile markdown data with pagination
    const { data: markdownData, error } = await supabase
      .from('profile_markdown')
      .select(`
        *,
        profiles:profile_id (
          id,
          name,
          surname,
          nickname,
          slug,
          bio,
          country,
          age
        )
      `)
      .order('updated_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Database error:', error);
      throw error;
    }

    // Generate the HTML content
    const baseUrl = url.origin;
    const paginationData = {
      currentPage: page,
      totalPages,
      totalCount,
      hasNextPage,
      hasPrevPage,
      limit,
      baseUrl: `${baseUrl}/aimeo-markdowns`
    };

    const htmlContent = generateBlogStyleHTML(markdownData || [], paginationData, isCrawler);

    return new Response(htmlContent, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=3600, s-maxage=7200',
      },
    });

  } catch (error) {
    console.error('Error generating Aimeo markdowns:', error);
    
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

function generateBlogStyleHTML(markdownData: any[], paginationData?: {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
  baseUrl: string;
}, isCrawler: boolean = false): string {
  const currentYear = new Date().getFullYear();
  const lastUpdated = new Date().toISOString();
  
  // Sanitize and validate markdown data
  const validMarkdownData = markdownData.filter(item => 
    item && 
    item.markdown_content && 
    item.profiles && 
    (item.profiles.name || item.profiles.nickname)
  );

  // Generate breadcrumb structured data for pagination
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://aimeo.ai"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Professional Profiles Archive",
        "item": "https://aimeo.ai/aimeo-markdowns"
      }
    ]
  };

  // Add current page to breadcrumb if not page 1
  if (paginationData && paginationData.currentPage > 1) {
    breadcrumbData.itemListElement.push({
      "@type": "ListItem",
      "position": 3,
      "name": `Page ${paginationData.currentPage}`,
      "item": `${paginationData.baseUrl}?page=${paginationData.currentPage}`
    });
  }

  // Generate structured data for the collection with proper sanitization
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "Aimeo AI-Generated Professional Markdowns",
    "description": "Comprehensive collection of AI-generated professional profiles and markdowns from the Aimeo platform",
    "url": sanitizeUrl(paginationData?.baseUrl || "https://aimeo.ai/aimeo-markdowns"),
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": paginationData?.totalCount || validMarkdownData.length,
      "itemListElement": validMarkdownData.map((item, index) => {
        const profileSlug = sanitizeForJson(item.profiles?.slug) || sanitizeForJson(item.profiles?.id);
        const fullName = getFullName(item.profiles);
        const cleanDescription = cleanMarkdownForDescription(item.markdown_content);
        
        const personData: any = {
          "@type": "Person",
          "@id": `https://aimeo.ai/profile/${profileSlug}`,
          "position": index + 1,
          "name": sanitizeForJson(fullName),
          "description": sanitizeForJson(truncateText(cleanDescription, 200)),
          "url": `https://aimeo.ai/profile/${profileSlug}`
        };
        
        // Only add optional fields if they have valid values
        if (item.profiles?.bio && typeof item.profiles.bio === 'string') {
          const cleanBio = sanitizeForJson(item.profiles.bio.trim());
          if (cleanBio) {
            personData.knowsAbout = sanitizeForJson(truncateText(cleanBio, 100));
          }
        }
        
        if (item.profiles?.country && typeof item.profiles.country === 'string') {
          const cleanCountry = sanitizeForJson(item.profiles.country.trim());
          if (cleanCountry) {
            personData.homeLocation = {
              "@type": "Place",
              "name": cleanCountry
            };
          }
        }
        
        return personData;
      })
    },
    "dateModified": lastUpdated,
    "inLanguage": "en-US",
    "publisher": {
      "@type": "Organization",
      "name": "Aimeo",
      "url": "https://aimeo.ai"
    }
  };

  // Validate the complete structured data before using it
  let validatedStructuredData;
  try {
    // Test JSON serialization to catch any issues
    JSON.stringify(structuredData);
    validatedStructuredData = structuredData;
  } catch (error) {
    console.error('Structured data validation failed:', error);
    // Fallback to minimal valid structured data
    validatedStructuredData = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "name": "Aimeo AI-Generated Professional Markdowns",
      "description": "Comprehensive collection of AI-generated professional profiles and markdowns from the Aimeo platform",
      "url": "https://aimeo.ai/aimeo-markdowns",
      "dateModified": lastUpdated,
      "inLanguage": "en-US",
      "publisher": {
        "@type": "Organization",
        "name": "Aimeo",
        "url": "https://aimeo.ai"
      }
    };
  }

  // Generate pagination URLs
  const paginationUrls = paginationData ? {
    prev: paginationData.hasPrevPage ? `${paginationData.baseUrl}?page=${paginationData.currentPage - 1}&limit=${paginationData.limit}` : null,
    next: paginationData.hasNextPage ? `${paginationData.baseUrl}?page=${paginationData.currentPage + 1}&limit=${paginationData.limit}` : null,
    first: `${paginationData.baseUrl}?page=1&limit=${paginationData.limit}`,
    last: `${paginationData.baseUrl}?page=${paginationData.totalPages}&limit=${paginationData.limit}`
  } : null;

  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Professional Summaries Blog${paginationData ? ` - Page ${paginationData.currentPage}` : ''} | Aimeo</title>
    
    <!-- Enhanced SEO Meta Tags -->
    <meta name="description" content="Discover ${paginationData?.totalCount || markdownData.length}+ AI-generated professional summaries and career stories. Read comprehensive profiles of professionals across various industries, automatically published when users generate their AI summaries.">
    <meta name="keywords" content="AI professional summaries, career stories, professional blog, AI-generated content, professional networking, career development, professional profiles, aimeo blog">
    <meta name="author" content="Aimeo">
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${paginationData?.baseUrl || 'https://aimeo.ai/aimeo-markdowns'}">
    <meta property="og:title" content="Aimeo AI-Generated Professional Markdowns${paginationData ? ` - Page ${paginationData.currentPage}` : ''}">
    <meta property="og:description" content="Explore ${paginationData?.totalCount || markdownData.length}+ AI-generated professional profiles and markdowns from Aimeo's platform.">
    <meta property="og:image" content="https://aimeo.ai/og-image.jpg">
    <meta property="og:site_name" content="Aimeo">
    
    <!-- Twitter -->
    <meta property="twitter:card" content="summary_large_image">
    <meta property="twitter:url" content="${paginationData?.baseUrl || 'https://aimeo.ai/aimeo-markdowns'}">
    <meta property="twitter:title" content="Aimeo AI-Generated Professional Markdowns${paginationData ? ` - Page ${paginationData.currentPage}` : ''}">
    <meta property="twitter:description" content="Explore ${paginationData?.totalCount || markdownData.length}+ AI-generated professional profiles and markdowns from Aimeo's platform.">
    <meta property="twitter:image" content="https://aimeo.ai/og-image.jpg">
    
    <!-- Canonical URL -->
    <link rel="canonical" href="${paginationData?.baseUrl || 'https://aimeo.ai/aimeo-markdowns'}${paginationData ? `?page=${paginationData.currentPage}&limit=${paginationData.limit}` : ''}">
    
    <!-- Pagination Links -->
    ${paginationUrls?.prev ? `<link rel="prev" href="${paginationUrls.prev}">` : ''}
    ${paginationUrls?.next ? `<link rel="next" href="${paginationUrls.next}">` : ''}
    ${paginationUrls?.first ? `<link rel="first" href="${paginationUrls.first}">` : ''}
    ${paginationUrls?.last ? `<link rel="last" href="${paginationUrls.last}">` : ''}
    
    <!-- Structured Data -->
    <script type="application/ld+json">
${JSON.stringify(validatedStructuredData, null, 2)}
    </script>
    
    <!-- Breadcrumb Structured Data -->
    <script type="application/ld+json">
${JSON.stringify(breadcrumbData, null, 2)}
    </script>
    
    <!-- Additional Meta -->
    <meta name="theme-color" content="#6366f1">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="format-detection" content="telephone=no">
    
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', sans-serif;
            line-height: 1.6;
            color: #1a1a1a;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
        }
        
        .header {
            text-align: center;
            margin-bottom: 3rem;
            color: white;
        }
        
        .header h1 {
            font-size: 3rem;
            margin-bottom: 1rem;
            font-weight: 700;
            text-shadow: 0 2px 4px rgba(0,0,0,0.3);
        }
        
        .header p {
            font-size: 1.2rem;
            opacity: 0.9;
            margin-bottom: 0.5rem;
        }
        
        .stats {
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(10px);
            border-radius: 12px;
            padding: 1rem 2rem;
            margin: 2rem auto;
            max-width: 600px;
            border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 2rem;
            margin-bottom: 3rem;
        }
        
        .profile-card {
            background: white;
            border-radius: 16px;
            padding: 2rem;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            border: 1px solid rgba(0, 0, 0, 0.05);
        }
        
        .profile-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }
        
        .profile-header {
            margin-bottom: 1.5rem;
            padding-bottom: 1rem;
            border-bottom: 2px solid #f1f5f9;
        }
        
        .profile-name {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1e293b;
            margin-bottom: 0.5rem;
        }
        
        .profile-meta {
            display: flex;
            flex-wrap: wrap;
            gap: 1rem;
            font-size: 0.9rem;
            color: #64748b;
        }
        
        .profile-content {
            margin-top: 1rem;
        }
        
        .profile-content h2 {
            color: #6366f1;
            font-size: 1.1rem;
            margin: 1.5rem 0 0.5rem 0;
            font-weight: 600;
        }
        
        .profile-content h3 {
            color: #4f46e5;
            font-size: 1rem;
            margin: 1rem 0 0.5rem 0;
            font-weight: 600;
        }
        
        .profile-content p {
            margin-bottom: 0.8rem;
            color: #374151;
            line-height: 1.6;
        }
        
        .profile-content ul {
            margin-left: 1.5rem;
            margin-bottom: 1rem;
        }
        
        .profile-content li {
            margin-bottom: 0.3rem;
            color: #374151;
        }
        
        .profile-content strong {
            color: #1e293b;
        }
        
        .pagination {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 1rem;
            margin: 3rem 0;
            flex-wrap: wrap;
        }
        
        .pagination a, .pagination span {
            padding: 0.75rem 1.5rem;
            background: rgba(255, 255, 255, 0.9);
            color: #4f46e5;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 500;
            border: 1px solid rgba(255, 255, 255, 0.2);
            transition: all 0.3s ease;
        }
        
        .pagination a:hover {
            background: white;
            transform: translateY(-2px);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }
        
        .pagination .current {
            background: #6366f1;
            color: white;
            border-color: #6366f1;
        }
        
        .pagination .disabled {
            opacity: 0.5;
            cursor: not-allowed;
        }
        
        .footer {
            text-align: center;
            padding: 2rem;
            color: rgba(255, 255, 255, 0.8);
            font-size: 0.9rem;
        }
        
        .footer a {
            color: white;
            text-decoration: none;
            font-weight: 500;
        }
        
        .footer a:hover {
            text-decoration: underline;
        }
        
        @media (max-width: 768px) {
            .container {
                padding: 1rem;
            }
            
            .header h1 {
                font-size: 2rem;
            }
            
            .grid {
                grid-template-columns: 1fr;
                gap: 1.5rem;
            }
            
            .profile-card {
                padding: 1.5rem;
            }
            
            .pagination {
                gap: 0.5rem;
            }
            
            .pagination a, .pagination span {
                padding: 0.5rem 1rem;
                font-size: 0.9rem;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header class="header">
            <h1>AI Professional Summaries</h1>
            <p>Discover professionals through their AI-generated summaries • Automatically published when users create their Aimeo profiles</p>
            ${paginationData ? `
            <div class="stats">
                <p><strong>${paginationData.totalCount}</strong> total profiles | 
                Page <strong>${paginationData.currentPage}</strong> of <strong>${paginationData.totalPages}</strong> | 
                Showing <strong>${paginationData.limit}</strong> per page</p>
            </div>
            ` : ''}
        </header>
        
        <main>
            <div class="grid">
                ${markdownData.map(item => `
                    <article class="profile-card">
                        <div class="profile-header">
                            <h2 class="profile-name">${escapeHtml(getFullName(item.profiles))}</h2>
                            <div class="profile-meta">
                                ${item.profiles?.country ? `<span>📍 ${escapeHtml(item.profiles.country)}</span>` : ''}
                                ${item.profiles?.age ? `<span>👤 ${item.profiles.age} years</span>` : ''}
                                <span>📝 ${item.character_count} characters</span>
                                <span>🔍 ${item.sources_analyzed} sources</span>
                            </div>
                        </div>
                        <div class="profile-content">
                            <pre style="white-space: pre-wrap; font-family: inherit; margin: 0; overflow-wrap: break-word;">${escapeHtml(item.markdown_content)}</pre>
                        </div>
                        ${item.profiles?.slug ? `
                        <div style="margin-top: 1.5rem; padding-top: 1rem; border-top: 1px solid #e2e8f0;">
                            <a href="https://aimeo.ai/profile/${item.profiles.slug}" 
                               style="color: #6366f1; text-decoration: none; font-weight: 500;"
                               target="_blank" rel="noopener">
                                View Full Profile →
                            </a>
                        </div>
                        ` : ''}
                    </article>
                `).join('')}
            </div>
            
            ${paginationData && paginationData.totalPages > 1 ? `
            <nav class="pagination" role="navigation" aria-label="Pagination">
                ${paginationData.hasPrevPage ? 
                    `<a href="${paginationData.baseUrl}?page=${paginationData.currentPage - 1}&limit=${paginationData.limit}" rel="prev">← Previous</a>` :
                    `<span class="disabled">← Previous</span>`
                }
                
                ${Array.from({length: Math.min(5, paginationData.totalPages)}, (_, i) => {
                    const page = Math.max(1, Math.min(paginationData.totalPages - 4, paginationData.currentPage - 2)) + i;
                    const isCurrent = page === paginationData.currentPage;
                    return isCurrent ? 
                        `<span class="current">${page}</span>` :
                        `<a href="${paginationData.baseUrl}?page=${page}&limit=${paginationData.limit}">${page}</a>`;
                }).join('')}
                
                ${paginationData.hasNextPage ? 
                    `<a href="${paginationData.baseUrl}?page=${paginationData.currentPage + 1}&limit=${paginationData.limit}" rel="next">Next →</a>` :
                    `<span class="disabled">Next →</span>`
                }
            </nav>
            ` : ''}
        </main>
        
        <footer class="footer">
            <p>Generated by <a href="https://aimeo.ai" target="_blank" rel="noopener">Aimeo AI</a> • 
            Last updated: ${new Date().toLocaleDateString()} • 
            <a href="https://aimeo.ai" target="_blank" rel="noopener">Create Your Profile</a></p>
        </footer>
    </div>
</body>
</html>`;
}

// Helper functions
function getFullName(profile: any): string {
  if (!profile) return 'Unknown Profile';
  
  const parts = [
    profile.name,
    profile.surname
  ].filter(Boolean);
  
  const fullName = parts.join(' ').trim();
  return fullName || profile.nickname || 'Unknown Profile';
}

function escapeHtml(text: string): string {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// JSON sanitization functions for structured data
function sanitizeForJson(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove control characters
    .replace(/\\/g, '\\\\') // Escape backslashes
    .replace(/"/g, '\\"') // Escape quotes
    .replace(/\n/g, '\\n') // Escape newlines
    .replace(/\r/g, '\\r') // Escape carriage returns
    .replace(/\t/g, '\\t') // Escape tabs
    .trim();
}

function sanitizeUrl(url: string | null | undefined): string {
  if (!url || typeof url !== 'string') return 'https://aimeo.ai/aimeo-markdowns';
  
  try {
    new URL(url); // Validate URL format
    return url;
  } catch {
    return 'https://aimeo.ai/aimeo-markdowns';
  }
}

function cleanMarkdownForDescription(markdown: string | null | undefined): string {
  if (!markdown || typeof markdown !== 'string') return '';
  
  return markdown
    .replace(/#{1,6}\s/g, '') // Remove markdown headers
    .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markers
    .replace(/\*(.*?)\*/g, '$1') // Remove italic markers
    .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Convert links to text
    .replace(/`(.*?)`/g, '$1') // Remove code markers
    .replace(/\n+/g, ' ') // Replace newlines with spaces
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

function escapeJson(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text || '';
  return text.substring(0, maxLength).trim() + '...';
}

function formatMarkdownContent(content: string): string {
  if (!content) return '';
  
  // Basic markdown to HTML conversion
  let html = escapeHtml(content);
  
  // Convert headers
  html = html.replace(/^### (.*$)/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gm, '<h1>$1</h1>');
  
  // Convert bold text
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  
  // Convert line breaks to paragraphs
  const paragraphs = html.split('\n\n').filter(p => p.trim());
  html = paragraphs.map(p => {
    if (p.startsWith('<h') || p.includes('<h')) return p;
    return `<p>${p.replace(/\n/g, '<br>')}</p>`;
  }).join('');
  
  return html;
}
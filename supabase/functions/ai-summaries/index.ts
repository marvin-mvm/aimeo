import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.50.2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Parse URL parameters for pagination
    const url = new URL(req.url);
    const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(10, parseInt(url.searchParams.get('limit') || '50'))); // Between 10-50 items per page
    const offset = (page - 1) * limit;

    console.log(`Fetching page ${page} with limit ${limit}, offset ${offset}`);

    // Get total count for pagination metadata
    const { count: totalCount, error: countError } = await supabase
      .from('profile_markdown')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      console.error('Error fetching count:', countError);
      throw countError;
    }

    // Fetch paginated profile markdown with profile information
    const { data: markdownData, error } = await supabase
      .from('profile_markdown')
      .select(`
        id,
        markdown_content,
        character_count,
        sources_analyzed,
        generated_at,
        profiles!inner (
          id,
          name,
          surname,
          nickname,
          slug,
          bio,
          country
        )
      `)
      .order('generated_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error('Error fetching markdown data:', error);
      throw error;
    }

    const totalPages = Math.ceil((totalCount || 0) / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    console.log(`Found ${markdownData?.length || 0} records, total: ${totalCount}, pages: ${totalPages}`);

    // Generate HTML content with pagination data
    const htmlContent = generateAISummariesHTML(
      markdownData || [], 
      {
        currentPage: page,
        totalPages,
        totalCount: totalCount || 0,
        hasNextPage,
        hasPrevPage,
        limit,
        baseUrl: `${url.protocol}//${url.host}${url.pathname}`
      }
    );

    // Add pagination-specific cache headers
    const cacheControl = page === 1 
      ? 'public, max-age=1800' // First page cached for 30 minutes (more dynamic)
      : 'public, max-age=7200'; // Other pages cached for 2 hours

    return new Response(htmlContent, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': cacheControl,
      },
    });

  } catch (error) {
    console.error('Error in ai-summaries function:', error);
    return new Response(JSON.stringify({ error: (error as any)?.message || 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Generate complete HTML page with enhanced SEO optimization and pagination
function generateAISummariesHTML(markdownData: any[], paginationData?: {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  limit: number;
  baseUrl: string;
}): string {
  const baseUrl = 'https://aimeo.ai';
  const currentDate = new Date().toISOString();
  
  // Calculate enhanced statistics
  const profilesOnPage = markdownData.length;
  const totalProfiles = paginationData?.totalCount || profilesOnPage;
  const totalCharacters = markdownData.reduce((sum, item) => sum + (item.character_count || 0), 0);
  const totalSources = markdownData.reduce((sum, item) => sum + (item.sources_analyzed || 0), 0);
  
  // Pagination variables
  const currentPage = paginationData?.currentPage || 1;
  const totalPages = paginationData?.totalPages || 1;
  const hasNextPage = paginationData?.hasNextPage || false;
  const hasPrevPage = paginationData?.hasPrevPage || false;
  
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI Professional Insights ${currentPage > 1 ? `Page ${currentPage} | ` : ''}${totalProfiles} Expert Profiles | Aimeo</title>
  
  <!-- Enhanced Meta Description with Pagination -->
  <meta name="description" content="Page ${currentPage} of ${totalPages}: Explore AI-generated professional insights from ${totalProfiles} expert profiles. ${currentPage > 1 ? `Showing ${profilesOnPage} profiles on page ${currentPage}. ` : ''}Comprehensive analysis of skills, experience, and achievements across diverse industries.">
  
  <!-- Comprehensive Keywords -->
  <meta name="keywords" content="AI professional insights, expert profiles analysis, talent discovery, professional networking, skills assessment, career development, industry expertise, AI-powered recruitment, professional summaries, Aimeo${currentPage > 1 ? `, page ${currentPage}` : ''}">
  
  <!-- Enhanced Open Graph Tags -->
  <meta property="og:title" content="AI Professional Insights ${currentPage > 1 ? `Page ${currentPage} | ` : ''}${totalProfiles} Expert Profiles | Aimeo">
  <meta property="og:description" content="Discover comprehensive AI-generated insights from ${totalProfiles} professional profiles. ${currentPage > 1 ? `Page ${currentPage} of ${totalPages}. ` : ''}Advanced analysis of skills, experience, and achievements.">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${baseUrl}/ai-summaries${currentPage > 1 ? `?page=${currentPage}` : ''}">
  <meta property="og:site_name" content="Aimeo">
  <meta property="og:locale" content="en_US">
  <meta property="og:image" content="${baseUrl}/assets/aimeo-logo.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Aimeo AI Professional Insights">
  
  <!-- Enhanced Twitter Card Tags -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="AI Professional Insights ${currentPage > 1 ? `Page ${currentPage} | ` : ''}${totalProfiles} Expert Profiles">
  <meta name="twitter:description" content="Comprehensive AI analysis of professional profiles, skills, and career achievements across diverse industries.">
  <meta name="twitter:site" content="@aimeo">
  <meta name="twitter:creator" content="@aimeo">
  <meta name="twitter:image" content="${baseUrl}/assets/aimeo-logo.jpg">
  
  <!-- Canonical and Pagination SEO -->
  <link rel="canonical" href="${baseUrl}/ai-summaries${currentPage > 1 ? `?page=${currentPage}` : ''}">
  ${hasPrevPage ? `<link rel="prev" href="${baseUrl}/ai-summaries${currentPage > 2 ? `?page=${currentPage - 1}` : ''}">` : ''}
  ${hasNextPage ? `<link rel="next" href="${baseUrl}/ai-summaries?page=${currentPage + 1}">` : ''}
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="author" content="Aimeo AI">
  <meta name="publisher" content="Aimeo">
  <meta name="copyright" content="© ${new Date().getFullYear()} Aimeo">
  <meta name="last-modified" content="${currentDate}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  
  <!-- Enhanced Structured Data with more comprehensive schema -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "AI Professional Insights",
    "description": "Comprehensive AI-generated analysis of professional profiles, skills, and career achievements",
    "url": "${baseUrl}/ai-summaries",
    "datePublished": "${currentDate}",
    "dateModified": "${currentDate}",
    "inLanguage": "en-US",
    "isAccessibleForFree": true,
    "publisher": {
      "@type": "Organization",
      "name": "Aimeo",
      "url": "${baseUrl}",
      "logo": {
        "@type": "ImageObject",
        "url": "${baseUrl}/assets/aimeo-logo.jpg",
        "width": 400,
        "height": 400
      },
      "foundingDate": "2024",
      "description": "AI-powered professional networking and talent discovery platform"
    },
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": ${totalProfiles},
      "description": "Collection of AI-analyzed professional profiles with comprehensive insights",
      "itemListElement": [
        ${markdownData.map((item, index) => {
          const profile = item.profiles || {};
          const fullName = getFullName(profile);
          const profileUrl = profile.slug ? `${baseUrl}/profile/${profile.slug}` : `${baseUrl}/profile/${profile.id}`;
          return `{
            "@type": "ListItem",
            "position": ${index + 1},
            "item": {
              "@type": "Person",
              "name": "${escapeJson(fullName)}",
              "description": "${escapeJson(truncateText(item.markdown_content || '', 300))}",
              "url": "${profileUrl}",
              "jobTitle": "${escapeJson(profile.bio || 'Professional')}",
              "nationality": "${escapeJson(profile.country || '')}",
              "worksFor": {
                "@type": "Organization",
                "name": "Aimeo Community"
              },
              "knowsAbout": "${escapeJson(truncateText(item.markdown_content || '', 100))}"
            }
          }`;
        }).join(', ')}
      ]
    },
    "breadcrumb": {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "${baseUrl}"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "AI Professional Insights",
          "item": "${baseUrl}/ai-summaries"
        }
      ]
    },
    "about": {
      "@type": "Thing",
      "name": "Professional Analysis",
      "description": "AI-powered analysis of professional profiles and career insights"
    }
  }
  </script>
  
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f8fafc;
      color: #334155;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
      padding: 40px 0;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      color: white;
      border-radius: 12px;
    }
    .header h1 {
      margin: 0 0 10px 0;
      font-size: 2.5rem;
      font-weight: 700;
    }
    .header p {
      margin: 0;
      font-size: 1.2rem;
      opacity: 0.9;
    }
    .stats {
      text-align: center;
      margin-bottom: 40px;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-top: 20px;
    }
    .stat-item {
      padding: 15px;
      background: #f8fafc;
      border-radius: 6px;
      border: 1px solid #e2e8f0;
    }
    .stat-number {
      font-size: 1.8rem;
      font-weight: 700;
      color: #6366f1;
      display: block;
    }
    .stat-label {
      color: #64748b;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 15px;
      margin: 40px 0;
      padding: 30px;
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      flex-wrap: wrap;
    }
    .pagination a, .pagination span {
      padding: 10px 16px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      text-decoration: none;
      color: #374151;
      font-weight: 500;
      transition: all 0.2s;
    }
    .pagination a:hover {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }
    .pagination .current {
      background: #6366f1;
      color: white;
      border-color: #6366f1;
    }
    .pagination .disabled {
      opacity: 0.5;
      pointer-events: none;
    }
    .pagination-info {
      color: #64748b;
      font-size: 0.9rem;
      margin: 0 10px;
    }
    .profile-summary {
      background: white;
      margin-bottom: 30px;
      padding: 30px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      border-left: 4px solid #6366f1;
    }
    .profile-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 10px;
    }
    .profile-name {
      font-size: 1.5rem;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
    }
    .profile-link {
      color: #6366f1;
      text-decoration: none;
      font-weight: 500;
      padding: 8px 16px;
      border: 1px solid #6366f1;
      border-radius: 6px;
      transition: all 0.2s;
    }
    .profile-link:hover {
      background: #6366f1;
      color: white;
    }
    .profile-meta {
      display: flex;
      gap: 20px;
      margin-bottom: 15px;
      font-size: 0.9rem;
      color: #64748b;
      flex-wrap: wrap;
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .markdown-content {
      color: #475569;
      line-height: 1.7;
    }
    .footer {
      text-align: center;
      margin-top: 60px;
      padding: 30px;
      background: #1e293b;
      color: white;
      border-radius: 12px;
    }
    .footer a {
      color: #6366f1;
      text-decoration: none;
    }
    @media (max-width: 768px) {
      body { padding: 10px; }
      .header h1 { font-size: 2rem; }
      .profile-header { flex-direction: column; align-items: flex-start; }
      .pagination { gap: 10px; }
      .pagination a, .pagination span { padding: 8px 12px; font-size: 0.9rem; }
      .stats-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>AI Professional Insights ${currentPage > 1 ? `- Page ${currentPage}` : ''}</h1>
    <p>Discover talent and expertise through AI-powered insights</p>
  </div>
  
  <div class="stats">
    <h2>📊 Platform Statistics</h2>
    <div class="stats-grid">
      <div class="stat-item">
        <span class="stat-number">${totalProfiles}</span>
        <span class="stat-label">Total Profiles</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${profilesOnPage}</span>
        <span class="stat-label">On This Page</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${totalPages}</span>
        <span class="stat-label">Total Pages</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${Math.round(totalCharacters / 1000)}K</span>
        <span class="stat-label">Characters</span>
      </div>
    </div>
  </div>
  
  ${totalPages > 1 ? `
  <nav class="pagination" role="navigation" aria-label="Pagination Navigation">
    <span class="pagination-info">Page ${currentPage} of ${totalPages}</span>
    
    ${hasPrevPage ? `
      <a href="${baseUrl}/ai-summaries${currentPage > 2 ? `?page=${currentPage - 1}` : ''}" 
         class="pagination-prev" 
         aria-label="Go to previous page">
        ← Previous
      </a>
    ` : `
      <span class="pagination-prev disabled">← Previous</span>
    `}
    
    ${(() => {
      let pageLinks = '';
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, currentPage + 2);
      
      // First page link
      if (startPage > 1) {
        pageLinks += `<a href="${baseUrl}/ai-summaries">1</a>`;
        if (startPage > 2) pageLinks += `<span>...</span>`;
      }
      
      // Page number links
      for (let i = startPage; i <= endPage; i++) {
        if (i === currentPage) {
          pageLinks += `<span class="current">${i}</span>`;
        } else {
          const pageUrl = i === 1 ? `${baseUrl}/ai-summaries` : `${baseUrl}/ai-summaries?page=${i}`;
          pageLinks += `<a href="${pageUrl}">${i}</a>`;
        }
      }
      
      // Last page link
      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pageLinks += `<span>...</span>`;
        pageLinks += `<a href="${baseUrl}/ai-summaries?page=${totalPages}">${totalPages}</a>`;
      }
      
      return pageLinks;
    })()}
    
    ${hasNextPage ? `
      <a href="${baseUrl}/ai-summaries?page=${currentPage + 1}" 
         class="pagination-next" 
         aria-label="Go to next page">
        Next →
      </a>
    ` : `
      <span class="pagination-next disabled">Next →</span>
    `}
  </nav>
  ` : ''}
  
  <main>
    ${markdownData.map(item => `
      <article class="profile-summary">
        <div class="profile-header">
          <h2 class="profile-name">${escapeHtml(getFullName(item.profiles))}</h2>
          <a href="https://aimeo.ai/profile/${item.profiles.slug || item.profiles.id}" class="profile-link">
            View Full Profile →
          </a>
        </div>
        
        <div class="profile-meta">
          ${item.profiles.country ? `<span class="meta-item">📍 ${escapeHtml(item.profiles.country)}</span>` : ''}
          <span class="meta-item">📝 ${item.character_count.toLocaleString()} characters</span>
          <span class="meta-item">🔍 ${item.sources_analyzed} sources analyzed</span>
          <span class="meta-item">🕒 ${new Date(item.generated_at).toLocaleDateString()}</span>
        </div>
        
        <div class="markdown-content">
          ${formatMarkdownContent(item.markdown_content)}
        </div>
      </article>
    `).join('')}
  </main>
  
  ${totalPages > 1 ? `
  <nav class="pagination" role="navigation" aria-label="Bottom Pagination Navigation">
    <span class="pagination-info">Page ${currentPage} of ${totalPages} • ${totalProfiles} total profiles</span>
    
    ${hasPrevPage ? `
      <a href="${baseUrl}/ai-summaries${currentPage > 2 ? `?page=${currentPage - 1}` : ''}" 
         class="pagination-prev">
        ← Previous Page
      </a>
    ` : ''}
    
    ${hasNextPage ? `
      <a href="${baseUrl}/ai-summaries?page=${currentPage + 1}" 
         class="pagination-next">
        Next Page →
      </a>
    ` : ''}
  </nav>
  ` : ''}
  
  <footer class="footer">
    <div style="margin-bottom: 20px;">
      <a href="${baseUrl}" style="margin: 0 15px;">🏠 Home</a>
      <a href="${baseUrl}/search" style="margin: 0 15px;">🔍 Search Professionals</a>
      <a href="${baseUrl}/landing" style="margin: 0 15px;">🚀 Join Community</a>
    </div>
    <p>
      Powered by <a href="https://aimeo.ai">Aimeo AI</a> - 
      AI-driven professional networking and talent discovery
    </p>
    <p style="margin-top: 10px; opacity: 0.7;">
      All content is AI-generated based on publicly available professional information
    </p>
  </footer>
</body>
</html>`;
}

function getFullName(profile: any): string {
  const parts = [profile.name, profile.surname].filter(Boolean);
  return parts.length > 0 ? parts.join(' ') : profile.nickname || 'Anonymous';
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function escapeJson(text: string): string {
  return text.replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

function formatMarkdownContent(content: string): string {
  // Simple markdown to HTML conversion for display
  return escapeHtml(content)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
    .replace(/^/, '<p>')
    .replace(/$/, '</p>');
}
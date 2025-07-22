
import React from 'react';

interface SitemapEntry {
  url: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: string;
}

interface SitemapGeneratorProps {
  entries: SitemapEntry[];
  baseUrl?: string;
}

export const SitemapGenerator: React.FC<SitemapGeneratorProps> = ({ 
  entries, 
  baseUrl = 'https://aimeo.ai' 
}) => {
  const generateSitemapXML = () => {
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(entry => `  <url>
    <loc>${baseUrl}${entry.url}</loc>
    ${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}
    ${entry.changefreq ? `<changefreq>${entry.changefreq}</changefreq>` : ''}
    ${entry.priority ? `<priority>${entry.priority}</priority>` : ''}
  </url>`).join('\n')}
</urlset>`;

    return sitemap;
  };

  return (
    <div className="bg-muted p-4 rounded-lg">
      <h3 className="font-semibold mb-2">Generated Sitemap</h3>
      <pre className="text-xs bg-background p-3 rounded overflow-auto max-h-96">
        {generateSitemapXML()}
      </pre>
    </div>
  );
};

// Static sitemap entries for the application
export const getStaticSitemapEntries = (): SitemapEntry[] => [
  { url: '', priority: '1.0', changefreq: 'daily' },
  { url: '/landing', priority: '0.9', changefreq: 'weekly' },
  { url: '/ecom', priority: '0.8', changefreq: 'weekly' },
  { url: '/aimeo-markdowns', priority: '0.9', changefreq: 'daily' },
  { url: '/api-directory', priority: '0.8', changefreq: 'weekly' },
  { url: '/search', priority: '0.7', changefreq: 'daily' },
  { url: '/auth', priority: '0.3', changefreq: 'monthly' },
];

// Generate paginated sitemap entries
export const generatePaginatedEntries = (
  basePath: string, 
  totalPages: number, 
  priority: string = '0.7',
  changefreq: 'daily' | 'weekly' = 'daily'
): SitemapEntry[] => {
  return Array.from({ length: totalPages }, (_, i) => ({
    url: `${basePath}?page=${i + 1}`,
    priority: i === 0 ? '0.9' : priority,
    changefreq
  }));
};

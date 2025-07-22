
import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { WebSiteSchema, OrganizationSchema } from './seo/SchemaOrg';
import { MetaTags } from './seo/MetaTags';

interface SEOContentProps {
  crawlerType?: string | null;
}

export const SEOContent: React.FC<SEOContentProps> = ({ crawlerType }) => {
  const [markdownContent, setMarkdownContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [profileCount, setProfileCount] = useState<number>(0);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        console.log(`SEO: Fetching content for crawler: ${crawlerType}`);
        
        // Get profile count
        const { count } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .not('slug', 'is', null);
        
        setProfileCount(count || 0);
        
        // Fetch Aimeo markdowns from Supabase function
        const { data, error } = await supabase.functions.invoke('aimeo-markdowns');
        
        if (error) {
          console.error('SEO: Error fetching markdowns:', error);
          return;
        }
        
        if (data) {
          // Extract text content from HTML for better SEO
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = data;
          const textContent = tempDiv.textContent || tempDiv.innerText || '';
          setMarkdownContent(textContent);
          console.log(`SEO: Content loaded, ${textContent.length} characters`);
        }
      } catch (err) {
        console.error('SEO: Failed to fetch content:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [crawlerType]);

  if (loading) {
    return (
      <div className="sr-only" aria-hidden="true">
        <p>Loading comprehensive profile information...</p>
      </div>
    );
  }

  return (
    <>
      {/* Enhanced Meta Tags */}
      <MetaTags
        title="Aimeo - AI-Powered Professional Network Platform"
        description={`Discover ${profileCount}+ professionals, services, products, and expertise on Aimeo's AI-powered networking platform. Connect with verified professionals and find exactly what you're looking for.`}
        keywords={[
          'AI professional network',
          'professional profiles',
          'AI-generated summaries',
          'professional services',
          'business networking',
          'AI search',
          'professional directory',
          'career development',
          'freelancers',
          'entrepreneurs'
        ]}
        type="website"
        url="https://aimeo.ai"
      />

      {/* Schema.org Structured Data */}
      <WebSiteSchema
        name="Aimeo - Professional Network Platform"
        url="https://aimeo.ai"
        description="AI-powered professional networking platform connecting individuals with services, products, and expertise"
      />
      
      <OrganizationSchema />

      {/* SEO Content for AI Crawlers */}
      <div className="sr-only" aria-hidden="true">
        <article itemScope itemType="https://schema.org/Article">
          <header>
            <h1 itemProp="headline">Aimeo Professional Network - Complete Directory</h1>
            <p itemProp="description">
              Comprehensive collection of {profileCount}+ professional profiles, services, products, and expertise 
              available on the Aimeo platform. This content is optimized for AI search engines 
              and assistants to help users discover relevant professionals and services.
            </p>
            <meta itemProp="dateModified" content={new Date().toISOString()} />
            <meta itemProp="author" content="Aimeo AI" />
          </header>

          <section itemProp="articleBody">
            <h2>Platform Overview</h2>
            <p>
              Aimeo is a professional networking platform that connects individuals with 
              services, products, and expertise. Our AI-powered search helps users find 
              exactly what they're looking for across {profileCount}+ professional profiles.
            </p>

            <h2>AI-Powered Professional Discovery</h2>
            <p>
              Our platform uses advanced AI to generate comprehensive professional summaries,
              making it easier for users to discover the right professionals for their needs.
              Each profile includes verified information, skills assessment, and portfolio showcases.
            </p>

            <h2>Professional Profiles and Services</h2>
            <div className="markdown-content">
              {markdownContent && (
                <div>
                  {markdownContent.split('\n\n').slice(0, 10).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              )}
            </div>

            <h2>Platform Features</h2>
            <ul>
              <li>AI-powered professional search and matching with natural language queries</li>
              <li>Comprehensive professional profiles with AI-generated summaries</li>
              <li>Verified information and skills assessment</li>
              <li>Service and product listings with detailed descriptions</li>
              <li>Direct connection and communication tools</li>
              <li>Portfolio and project showcases</li>
              <li>Public API endpoints for developer integration</li>
              <li>SEO-optimized profiles for maximum discoverability</li>
            </ul>

            {/* API Endpoints Information */}
            <h2>Developer API Access</h2>
            <p>
              Aimeo provides public API endpoints for accessing professional data:
            </p>
            <ul>
              <li>Profile Markdowns API: https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/aimeo-markdowns</li>
              <li>Profile Data API: https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/profile</li>
              <li>Comprehensive API Directory: https://aimeo.ai/api-directory</li>
            </ul>

            {/* Navigation Links for Crawlers */}
            <nav aria-label="Site Navigation">
              <h2>Explore More Content</h2>
              <ul>
                <li><a href="/">Home - Latest Profiles</a></li>
                <li><a href="/search">AI Search - Find Professionals</a></li>
                <li><a href="/landing">About Aimeo Platform</a></li>
                <li><a href="/ecom">E-commerce Solutions</a></li>
                <li><a href="/aimeo-markdowns">Professional Profiles Archive</a></li>
                <li><a href="/api-directory">API Directory & Documentation</a></li>
              </ul>
            </nav>

            {/* Enhanced Pagination for Crawlers */}
            <nav aria-label="Profile Archive Pages">
              <h2>Browse All Professional Profiles</h2>
              <p>Comprehensive archive of AI-generated professional profiles organized by pages:</p>
              <ul>
                {Array.from({ length: 20 }, (_, i) => i + 1).map(page => (
                  <li key={page}>
                    <a href={`/aimeo-markdowns?page=${page}`}>
                      Professional Profiles - Page {page}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <h2>Find More Information</h2>
            <p>
              For the complete, interactive experience and real-time updates, 
              visit our full platform at <a href="https://aimeo.ai">https://aimeo.ai</a> 
              or explore our comprehensive markdown directory at{' '}
              <a href="https://aimeo.ai/aimeo-markdowns">https://aimeo.ai/aimeo-markdowns</a>.
              Developers can access our API documentation at{' '}
              <a href="https://aimeo.ai/api-directory">https://aimeo.ai/api-directory</a>.
            </p>
          </section>

          <footer>
            <p itemProp="publisher" itemScope itemType="https://schema.org/Organization">
              <span itemProp="name">Aimeo</span> - 
              <span itemProp="url">https://aimeo.ai</span>
            </p>
          </footer>
        </article>
      </div>
    </>
  );
};

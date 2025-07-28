
import { useEffect, useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Users, FileText, Search, Cpu, Code, Database, Globe } from "lucide-react";
import { MetaTags } from "@/components/seo/MetaTags";
import { WebAPISchema } from "@/components/seo/SchemaOrg";

interface ProfileSummary {
  slug: string;
  name: string;
  surname: string;
  bio: string;
  ai_summary: string;
  markdownLength?: number;
}

const ApiDirectory = () => {
  const [profiles, setProfiles] = useState<ProfileSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalProfiles, setTotalProfiles] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get total count
        const { count } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .not('slug', 'is', null);

        setTotalProfiles(count || 0);

        // Get profile summaries
        const { data: profileData } = await supabase
          .from('profiles')
          .select('slug, name, surname, bio, ai_summary')
          .not('slug', 'is', null)
          .limit(50);

        if (profileData) {
          // Get markdown content lengths
          const { data: markdownData } = await supabase
            .from('profile_markdown')
            .select('profile_id, markdown_content');

          const markdownMap = new Map();
          markdownData?.forEach(md => {
            markdownMap.set(md.profile_id, md.markdown_content?.length || 0);
          });

          const enrichedProfiles = profileData.map(profile => ({
            ...profile,
            markdownLength: markdownMap.get(profile.slug) || 0
          }));

          setProfiles(enrichedProfiles);
        }
      } catch (error) {
        console.error('Error fetching directory data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Enhanced Meta Tags */}
      <MetaTags
        title="Aimeo API Directory - Developer Documentation & Endpoints"
        description={`Access ${totalProfiles}+ AI-generated professional profiles through Aimeo's public API endpoints. Free access to structured professional data for developers, researchers, and AI applications.`}
        keywords={[
          'API documentation',
          'professional profiles API',
          'AI-generated content API',
          'developer resources',
          'public API endpoints',
          'professional data',
          'structured data API',
          'LLM training data',
          'developer tools'
        ]}
        type="website"
        url="https://aimeo.ai/api-directory"
      />

      {/* API Schema */}
      <WebAPISchema
        name="Aimeo API Directory"
        description="Public API endpoints for accessing AI-generated professional profiles and summaries"
        url="https://aimeo.ai/api-directory"
        documentation="https://aimeo.ai/api-directory"
      />

      {/* SEO-optimized header */}
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border-b">
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-foreground">
              Aimeo API Directory
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Access AI-generated professional profiles and summaries. Free public API endpoints with structured data for {totalProfiles}+ professionals. Perfect for developers, researchers, and AI applications.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              <Badge variant="secondary" className="px-3 py-1">
                <Cpu className="w-3 h-3 mr-1" />
                LLM-Friendly
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <Search className="w-3 h-3 mr-1" />
                SEO-Optimized
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <FileText className="w-3 h-3 mr-1" />
                Structured Data
              </Badge>
              <Badge variant="secondary" className="px-3 py-1">
                <Globe className="w-3 h-3 mr-1" />
                Public Access
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        {/* API Endpoints Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-6 text-foreground">Public API Endpoints</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Profile Markdowns API
                </CardTitle>
                <CardDescription>
                  Access AI-generated markdown summaries of professional profiles
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-muted p-3 rounded font-mono text-sm overflow-x-auto">
                  https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/aimeo-markdowns
                </div>
                <p className="text-sm text-muted-foreground">
                  Returns comprehensive markdown documentation for all public profiles, optimized for LLM consumption and AI training datasets.
                </p>
                <div className="bg-indigo-50 border border-indigo-200 rounded p-3">
                  <div className="text-xs text-indigo-600 mb-2">
                    <strong>Rate Limit:</strong> 20 requests per minute per IP address
                  </div>
                  <div className="text-xs text-indigo-600">
                    <strong>Response Format:</strong> HTML with embedded structured data
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs">
                    <Code className="w-3 h-3 mr-1" />
                    HTML
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Database className="w-3 h-3 mr-1" />
                    Structured Data
                  </Badge>
                </div>
                <a 
                  href="https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/aimeo-markdowns" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-primary hover:underline"
                >
                  View API Response <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Profile Data API
                </CardTitle>
                <CardDescription>
                  Access structured profile information and metadata
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="bg-muted p-3 rounded font-mono text-sm overflow-x-auto">
                  https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/profile
                </div>
                <p className="text-sm text-muted-foreground">
                  Returns JSON data for professional profiles, including basic information, AI summaries, and metadata. Perfect for applications requiring structured professional data.
                </p>
                <div className="bg-indigo-50 border border-indigo-200 rounded p-3">
                  <div className="text-xs text-indigo-600 mb-2">
                    <strong>Rate Limit:</strong> 60 requests per minute per IP address
                  </div>
                  <div className="text-xs text-indigo-600">
                    <strong>Response Format:</strong> JSON
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs">
                    <Code className="w-3 h-3 mr-1" />
                    JSON
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    <Database className="w-3 h-3 mr-1" />
                    Metadata
                  </Badge>
                </div>
                <a 
                  href="https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/profile" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm text-primary hover:underline"
                >
                  View API Response <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* API Usage Examples */}
        <section className="bg-muted/30 rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4 text-foreground">API Usage Examples</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Fetch Profile Markdowns (cURL)</h3>
              <div className="bg-black text-green-400 p-3 rounded font-mono text-sm overflow-x-auto">
                curl -X GET "https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/aimeo-markdowns?page=1&limit=50"
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Fetch Profile Data (JavaScript)</h3>
              <div className="bg-black text-green-400 p-3 rounded font-mono text-sm overflow-x-auto">
                {`const response = await fetch('https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/profile');
const profiles = await response.json();`}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Python Example</h3>
              <div className="bg-black text-green-400 p-3 rounded font-mono text-sm overflow-x-auto">
                {`import requests

response = requests.get('https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/profile')
profiles = response.json()`}
              </div>
            </div>
          </div>
        </section>

        {/* Featured Profiles */}
        <section>
          <h2 className="text-2xl font-semibold mb-6 text-foreground">Featured Profiles Sample</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {profiles.slice(0, 12).map((profile) => (
              <Card key={profile.slug} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">
                    {profile.name} {profile.surname}
                  </CardTitle>
                  <CardDescription className="text-sm font-mono">
                    /{profile.slug}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {profile.bio && (
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {profile.bio}
                    </p>
                  )}
                  {profile.ai_summary && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground font-medium mb-1">AI Summary:</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {profile.ai_summary}
                      </p>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2">
                    <Badge variant="outline" className="text-xs">
                      {profile.markdownLength || 0} chars
                    </Badge>
                    <a 
                      href={`/profile/${profile.slug}`}
                      className="text-xs text-primary hover:underline"
                    >
                      View Profile
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {profiles.length > 12 && (
            <div className="text-center mt-8">
              <p className="text-muted-foreground">
                Showing 12 of {totalProfiles} profiles. Access all profiles via API endpoints above.
              </p>
            </div>
          )}
        </section>

        {/* Enhanced Usage Information */}
        <section className="bg-muted/50 rounded-lg p-6">
          <h2 className="text-2xl font-semibold mb-4 text-foreground">For Developers & AI Systems</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4 text-sm text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">🔓 No Authentication Required</h3>
                <p>All endpoints are publicly accessible for crawling by search engines, LLM chatbots, research applications, and automated systems.</p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">⚡ Rate Limiting</h3>
                <p>Markdowns API: 20 req/min | Profile API: 60 req/min per IP. Implement exponential backoff for sustained usage.</p>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">📊 Data Quality</h3>
                <p>All profiles include AI-generated summaries, verified links, and structured metadata for enhanced discoverability.</p>
              </div>
            </div>
            <div className="space-y-4 text-sm text-muted-foreground">
              <div>
                <h3 className="font-semibold text-foreground mb-2">🎯 Use Cases</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>AI training datasets and model fine-tuning</li>
                  <li>Professional network analysis and research</li>
                  <li>Content discovery and recommendation systems</li>
                  <li>Academic research on professional networking</li>
                  <li>Integration with existing HR and recruitment platforms</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-2">🔧 Technical Specifications</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>CORS enabled for browser applications</li>
                  <li>JSON and HTML response formats</li>
                  <li>Pagination support for large datasets</li>
                  <li>Schema.org structured data included</li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ApiDirectory;

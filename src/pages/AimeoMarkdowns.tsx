import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCrawlerDetection } from '@/hooks/useCrawlerDetection';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, FileText, ArrowRight } from 'lucide-react';

interface BlogPost {
  id: string;
  profile_id: string;
  markdown_content: string;
  character_count: number;
  sources_analyzed: number;
  generated_at: string;
  updated_at: string;
  profiles: {
    name: string;
    surname: string | null;
    slug: string | null;
    bio: string | null;
  } | null;
}

const AimeoMarkdowns = () => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { isCrawler } = useCrawlerDetection();

  useEffect(() => {
    const fetchBlogPosts = async () => {
      try {
        // For crawlers, use the edge function for SEO-optimized HTML
        if (isCrawler) {
          const { data, error } = await supabase.functions.invoke('aimeo-markdowns', {
            body: { page: 1, crawler: true }
          });
          
          if (!error && data) {
            document.open();
            document.write(data);
            document.close();
            return;
          }
        }
        
        // For regular users, fetch structured data
        const { data, error } = await supabase
          .from('profile_markdown')
          .select(`
            *,
            profiles (
              name,
              surname,
              slug,
              bio
            )
          `)
          .order('updated_at', { ascending: false })
          .range((page - 1) * 10, page * 10 - 1);
        
        if (error) {
          throw error;
        }
        
        setBlogPosts(data || []);
        setHasMore((data || []).length === 10);
      } catch (err) {
        console.error('Error fetching blog posts:', err);
        setError('Failed to load blog posts');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogPosts();
  }, [isCrawler, page]);

  // For crawlers, don't render any React components at all
  if (isCrawler) {
    return null;
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getExcerpt = (markdown: string, maxLength = 200) => {
    // Remove markdown formatting and extract plain text
    const plainText = markdown
      .replace(/#{1,6}\s/g, '') // Remove headers
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.*?)\*/g, '$1') // Remove italic
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
      .replace(/\|.*?\|/g, '') // Remove tables
      .replace(/```[\s\S]*?```/g, '') // Remove code blocks
      .replace(/`([^`]+)`/g, '$1') // Remove inline code
      .trim();
    
    return plainText.length > maxLength ? plainText.substring(0, maxLength) + '...' : plainText;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading AI summaries...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted">
        <div className="text-center">
          <p className="text-destructive mb-4">Failed to load AI summaries</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-foreground mb-4">AI Professional Summaries</h1>
          <p className="text-lg text-muted-foreground">
            Discover professionals through AI-generated summaries of their work, projects, and expertise.
          </p>
        </div>
      </div>

      {/* Blog Posts */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {blogPosts.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No summaries yet</h3>
            <p className="text-muted-foreground">AI-generated professional summaries will appear here.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {blogPosts.map((post) => (
              <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(post.updated_at)}</span>
                    <span>•</span>
                    <User className="h-4 w-4" />
                    <span>{post.profiles?.name} {post.profiles?.surname}</span>
                  </div>
                  <CardTitle className="text-2xl font-bold">
                    {post.profiles?.name} {post.profiles?.surname} - Professional Summary
                  </CardTitle>
                  <CardDescription className="text-base">
                    {getExcerpt(post.markdown_content)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Badge variant="secondary">
                        {post.character_count.toLocaleString()} characters
                      </Badge>
                      <Badge variant="outline">
                        {post.sources_analyzed} sources analyzed
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      className="group"
                      onClick={() => window.open(`/profile/${post.profiles?.slug}`, '_blank')}
                    >
                      View Profile
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {hasMore && (
          <div className="text-center mt-12">
            <Button
              onClick={() => setPage(p => p + 1)}
              variant="outline"
              size="lg"
            >
              Load More Summaries
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AimeoMarkdowns;
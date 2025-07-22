import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Bot } from "lucide-react";

interface ProfileShowcaseAimeoMarkdownProps {
  profileId: string;
}

export const ProfileShowcaseAimeoMarkdown = ({ profileId }: ProfileShowcaseAimeoMarkdownProps) => {
  const [markdownContent, setMarkdownContent] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadMarkdown = async () => {
      if (!profileId) return;
      
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('profile_markdown')
          .select('markdown_content, character_count, sources_analyzed, updated_at')
          .eq('profile_id', profileId)
          .maybeSingle();

        if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
          throw error;
        }

        if (data) {
          setMarkdownContent(data.markdown_content);
        }
      } catch (error: any) {
        console.error('Error loading markdown:', error);
      } finally {
        setLoading(false);
      }
    };

    loadMarkdown();
  }, [profileId]);

  if (loading) {
    return (
      <Card className="border-dashed border-2 border-gray-300">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2"></div>
            <div className="h-4 bg-gray-300 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!markdownContent) {
    return null; // Don't show anything if no markdown is available
  }

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 flex flex-col h-full">
      <CardHeader className="pb-4 flex-shrink-0">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bot className="w-5 h-5 text-primary" />
          AI-Optimized Profile Summary
          <FileText className="w-4 h-4 text-muted-foreground" />
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          This comprehensive summary is optimized for AI chatbots like ChatGPT, Gemini, and Perplexity to understand this professional's capabilities and experience.
        </p>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <div className="h-full overflow-y-auto px-6 pb-6">
          <div 
            className="prose prose-sm max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-code:text-foreground prose-pre:bg-muted prose-pre:text-foreground"
            style={{ 
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              lineHeight: '1.6'
            }}
          >
            {markdownContent}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
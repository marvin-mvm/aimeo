import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Copy, Check, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAimeoMarkdown } from "@/hooks/useAimeoMarkdown";
import { ProfileData } from "@/types/profile";


interface AimeoMarkdownProps {
  profile: ProfileData;
  profileId: string | null;
}

export const AimeoMarkdown = ({ profile, profileId }: AimeoMarkdownProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const { generating, loading, markdownContent, generateMarkdown, loadExistingMarkdown, setMarkdownContent } = useAimeoMarkdown();

  // Load existing markdown when component mounts
  useEffect(() => {
    if (profileId) {
      loadExistingMarkdown(profileId);
    }
  }, [profileId, loadExistingMarkdown]);

  const handleGenerate = async () => {
    await generateMarkdown(profile);
  };

  const handleCopy = async () => {
    if (markdownContent) {
      await navigator.clipboard.writeText(markdownContent);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Aimeo Markdown copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Card className="flex flex-col h-full max-h-[600px] bg-gradient-to-br from-slate-50/50 to-blue-50/50 backdrop-blur-sm border border-white/20 shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Aimeo Markdown
        </CardTitle>
        <div className="flex gap-2">
          {markdownContent && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopy}
              className="h-8"
            >
              {copied ? (
                <Check className="h-3 w-3" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>
          )}
          <Button
            onClick={handleGenerate}
            disabled={generating || !profile.name}
            size="sm"
            className="h-8"
          >
            {generating ? (
              <>
                <Loader2 className="h-3 w-3 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Markdown"
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 min-h-0">
      {loading ? (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2 text-muted-foreground">Loading markdown...</span>
        </div>
      ) : markdownContent ? (
          <ScrollArea className="h-full w-full rounded-md border">
            <div className="p-4">
              <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">
                {markdownContent}
              </pre>
            </div>
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center h-[400px] text-center p-6">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Generate Your Aimeo Markdown</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-sm">
              Create a comprehensive AI-readable markdown summary optimized for search tools like ChatGPT, Gemini, and Perplexity.
            </p>
            <Button
              onClick={handleGenerate}
              disabled={generating || !profile.name}
              size="lg"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Markdown"
              )}
            </Button>
            {!profile.name && (
              <p className="text-sm text-muted-foreground mt-2">
                Please save your profile first
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
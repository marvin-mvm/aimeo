import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ProfileData } from "@/types/profile";
import { Button } from "@/components/ui/button";
import { Sparkles, CheckCircle, Clock } from "lucide-react";

interface ProfileShowcaseAISummaryProps {
  profile: ProfileData;
  onGenerateAI?: () => void;
  generatingAI?: boolean;
  hasAnalyzedLinks?: boolean;
  analyzedLinksCount?: number;
}

export const ProfileShowcaseAISummary = ({ 
  profile,
  onGenerateAI,
  generatingAI = false,
  hasAnalyzedLinks = false,
  analyzedLinksCount = 0
}: ProfileShowcaseAISummaryProps) => {
  const isProfileComplete = !!(profile.name && profile.workDescription && profile.country);
  const hasContent = isProfileComplete || hasAnalyzedLinks;
  
  // If AI summary exists, show it
  if (profile.aiSummary) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-muted-foreground">AI Persona</h4>
          {onGenerateAI && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onGenerateAI}
              disabled={generatingAI}
              className="text-xs h-6 px-2 text-[hsl(var(--persona-primary))] hover:text-[hsl(var(--persona-primary))] hover:bg-[hsl(var(--persona-muted))]"
            >
              {generatingAI ? (
                <>
                  <Clock className="w-3 h-3 mr-1 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 mr-1" />
                  Regenerate
                </>
              )}
            </Button>
          )}
        </div>
        <div className="bg-[hsl(var(--persona-muted))] p-3 rounded-lg border border-[hsl(var(--persona-border))] shadow-sm overflow-hidden">
          <ResponsiveParagraph className="text-xs text-[hsl(var(--persona-primary))] leading-relaxed font-medium break-words">
            {profile.aiSummary}
          </ResponsiveParagraph>
        </div>
      </div>
    );
  }

  // Empty state with generate option
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-muted-foreground">AI Persona</h4>
      <div className="bg-[hsl(var(--persona-muted))] p-4 rounded-lg border border-[hsl(var(--persona-border))] shadow-sm">
        <div className="space-y-3">
          <div className="text-center">
            <Sparkles className="w-6 h-6 mx-auto mb-2 text-[hsl(var(--persona-primary))]" />
            <p className="text-xs text-[hsl(var(--persona-primary))] font-medium mb-1">
              Generate Your AI Persona
            </p>
            <p className="text-xs text-muted-foreground">
              Create a professional summary based on your profile and portfolio
            </p>
          </div>

          {/* Prerequisites Indicators */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs">
              {isProfileComplete ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <div className="w-3 h-3 rounded-full border border-muted-foreground" />
              )}
              <span className={isProfileComplete ? "text-green-600" : "text-muted-foreground"}>
                Profile complete (name, work description, country)
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              {hasAnalyzedLinks ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <div className="w-3 h-3 rounded-full border border-muted-foreground" />
              )}
              <span className={hasAnalyzedLinks ? "text-green-600" : "text-muted-foreground"}>
                {analyzedLinksCount > 0 
                  ? `${analyzedLinksCount} portfolio links analyzed`
                  : "Portfolio links analyzed"
                }
              </span>
            </div>
          </div>

          {/* Generate Button */}
          {onGenerateAI && (
            <div className="pt-2">
              <Button
                onClick={onGenerateAI}
                disabled={generatingAI || !hasContent}
                className="w-full h-8 text-xs bg-[hsl(var(--persona-primary))] hover:bg-[hsl(var(--persona-primary))] text-white"
                size="sm"
              >
                {generatingAI ? (
                  <>
                    <Clock className="w-3 h-3 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 mr-2" />
                    Generate AI Persona
                  </>
                )}
              </Button>
              {!hasContent && (
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Complete your profile or add portfolio links to generate
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
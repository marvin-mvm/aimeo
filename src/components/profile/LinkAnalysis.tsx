
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CheckCircle, AlertCircle, Eye } from "lucide-react";
import { Link } from "@/types/link";
import { useToast } from "@/hooks/use-toast";
import { LinkAnalysisConfirmDialog } from "./LinkAnalysisConfirmDialog";

interface LinkAnalysisProps {
  link: Link;
  onUpdateLink: (field: keyof Link, value: string) => void;
  onAnalyze: (linkId: string) => Promise<void>;
  isAnalyzing: boolean;
}

export const LinkAnalysis = ({ link, onUpdateLink, onAnalyze, isAnalyzing }: LinkAnalysisProps) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const { toast } = useToast();

  const isLinkAnalyzed = link.scraping_status === 'completed' && !!(link.scraped_content && link.scraped_at);
  const isLinkFailed = link.scraping_status === 'failed';
  const isLinkProcessing = link.scraping_status === 'processing';

  const handleAnalyzeClick = () => {
    if (!link.url || link.url.trim() === '') {
      toast({
        title: "Error",
        description: "Please enter a URL first",
        variant: "destructive"
      });
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleConfirmAnalysis = async () => {
    setShowConfirmDialog(false);
    try {
      await onAnalyze(link.id);
    } catch (error) {
      console.error('Error during link analysis:', error);
      toast({
        title: "Error",
        description: "Failed to analyze link. Please try again.",
        variant: "destructive"
      });
    }
  };

  const getAnalyzeButtonText = () => {
    if (isAnalyzing || isLinkProcessing) return "Analyzing...";
    if (isLinkAnalyzed) return "Re-analyze";
    if (isLinkFailed) return "Retry";
    return "Analyze";
  };

  const getAnalyzeButtonIcon = () => {
    if (isAnalyzing || isLinkProcessing) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    if (isLinkAnalyzed) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
    if (isLinkFailed) {
      return <AlertCircle className="w-4 h-4" />;
    }
    return <Eye className="w-4 h-4" />;
  };

  const getAnalyzeButtonVariant = () => {
    if (isLinkAnalyzed) return "outline";
    if (isLinkFailed) return "destructive";
    return "default";
  };

  const isAnalyzeDisabled = isAnalyzing || !link.url || link.url.trim() === '' || isLinkProcessing;

  return (
    <div className="space-y-4">
      {/* URL Input and Analyze Button */}
      <div className="flex gap-2">
        <div className="flex-1">
          <Label htmlFor="link-url">URL</Label>
          <Input
            id="link-url"
            value={link.url}
            onChange={(e) => onUpdateLink('url', e.target.value)}
            placeholder="https://example.com/your-profile"
          />
        </div>
        <div className="flex items-end">
          <Button
            onClick={handleAnalyzeClick}
            disabled={isAnalyzeDisabled}
            variant={getAnalyzeButtonVariant()}
            size="default"
            className="whitespace-nowrap"
          >
            {getAnalyzeButtonIcon()}
            <span className="ml-2">{getAnalyzeButtonText()}</span>
          </Button>
        </div>
      </div>

      {/* Link Title and Type */}
      <div className="flex gap-2">
        <div className="flex-1">
          <Label htmlFor="link-title">Link Title</Label>
          <Input
            id="link-title"
            value={link.title || ''}
            onChange={(e) => onUpdateLink('title', e.target.value)}
            placeholder="e.g., My Portfolio Website"
          />
        </div>
        <div className="flex-1">
          <Label htmlFor="link-type">Link Type</Label>
          <Select
            value={link.description || 'Personal portfolio website'} 
            onValueChange={(value) => onUpdateLink('description', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Personal portfolio website">Personal portfolio website</SelectItem>
              <SelectItem value="Company Profile or website I own">Company Profile or website I own</SelectItem>
              <SelectItem value="Company website I'm employed">Company website I'm employed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Status Display */}
      {(isLinkAnalyzed || isLinkFailed) && (
        <div className={`p-3 rounded-lg text-sm ${
          isLinkAnalyzed 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {isLinkAnalyzed ? (
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              <span>Link analyzed successfully! Content is ready for AI persona generation.</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{link.error_message || 'Failed to analyze link. Please try again.'}</span>
            </div>
          )}
        </div>
      )}

      <LinkAnalysisConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmAnalysis}
        linkUrl={link.url}
      />
    </div>
  );
};

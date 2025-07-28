
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Eye, Loader2, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { Link } from "@/types/link";
import { LinkStatusDisplay } from "./LinkStatusDisplay";
import { LinkAnalysisConfirmDialog } from "./LinkAnalysisConfirmDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { ProfileData } from "@/types/profile";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface LinkItemProps {
  link: Link;
  index: number;
  onUpdate: (id: string, field: keyof Link, value: string) => void;
  onRemove: (id: string) => void;
  onCheck: (id: string) => void;
  isLoading: boolean;
  profile?: ProfileData;
}

export const LinkItem = ({ link, index, onUpdate, onRemove, onCheck, isLoading, profile }: LinkItemProps) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [isProcessingLocally, setIsProcessingLocally] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { getAnalyzedLinksRestriction, isFreeUser } = useTierRestrictions(profile);

  const isLinkAnalyzed = (link: Link): boolean => {
    return link.scraping_status === 'completed' && !!(link.scraped_content && link.scraped_at);
  };

  const isLinkFailed = (link: Link): boolean => {
    return link.scraping_status === 'failed';
  };

  const isLinkProcessing = (link: Link): boolean => {
    return link.scraping_status === 'processing';
  };

  const getButtonVariant = () => {
    if (isLinkAnalyzed(link)) return "outline";
    if (isLinkFailed(link)) return "destructive";
    return "default";
  };

  const getButtonIcon = () => {
    if (isLoading || isLinkProcessing(link) || isProcessingLocally) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    if (isLinkAnalyzed(link)) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
    if (isLinkFailed(link)) {
      return <AlertCircle className="w-4 h-4" />;
    }
    return <Eye className="w-4 h-4" />;
  };

  const getButtonText = () => {
    if (isLoading || isLinkProcessing(link) || isProcessingLocally) return "Analyzing...";
    if (isLinkAnalyzed(link)) return "Re-analyze";
    if (isLinkFailed(link)) return "Retry";
    return "Analyze Link";
  };

  const handleCheckClick = () => {
    // Prevent multiple clicks while processing
    if (isProcessingLocally || isLoading || isLinkProcessing(link)) {
      console.log('Button click ignored - already processing');
      return;
    }

    // Validate URL before showing dialog
    if (!link.url || link.url.trim() === '') {
      return;
    }

    // Check tier restrictions for link analysis
    const restriction = getAnalyzedLinksRestriction();
    const isCurrentLinkAnalyzed = isLinkAnalyzed(link);
    
    // Allow re-analysis of the current link, but check restrictions for new analysis
    if (!isCurrentLinkAnalyzed && !restriction.isAllowed) {
      return; // Don't show dialog, let the UI show upgrade prompt
    }
    
    // Show confirmation dialog
    setShowConfirmDialog(true);
  };

  const handleConfirmAnalysis = async () => {
    if (isProcessingLocally || isLoading || isLinkProcessing(link)) {
      console.log('Analysis confirmation ignored - already processing');
      return;
    }

    setIsProcessingLocally(true);
    setShowConfirmDialog(false);
    
    try {
      console.log('Starting link analysis for:', link.id);
      await onCheck(link.id);
      console.log('Link analysis completed for:', link.id);
    } catch (error) {
      console.error('Error during link analysis:', error);
    } finally {
      // Reset the local processing state
      setIsProcessingLocally(false);
    }
  };

  const restriction = getAnalyzedLinksRestriction();
  const isCurrentLinkAnalyzed = isLinkAnalyzed(link);
  const canAnalyze = isCurrentLinkAnalyzed || restriction.isAllowed;
  
  const isButtonDisabled = isLoading || !link.url || link.url.trim() === '' || !link.description || link.description.trim() === '' || isLinkProcessing(link) || isProcessingLocally;

  return (
    <>
      <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
        {!isFreeUser && (
          <div className="flex items-center justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteDialog(true)}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor={`link-url-${link.id}`}>URL *</Label>
            <div className="flex items-center gap-2">
              {canAnalyze ? (
                <Button
                  variant={getButtonVariant()}
                  size="sm"
                  onClick={handleCheckClick}
                  disabled={isButtonDisabled}
                  className="flex items-center gap-2"
                >
                  {getButtonIcon()}
                  {getButtonText()}
                </Button>
              ) : (
                <UpgradePrompt reason={restriction.upgradeReason} />
              )}
            </div>
          </div>
          <div className="relative">
            <Input
              id={`link-url-${link.id}`}
              value={link.url}
              onChange={(e) => onUpdate(link.id, 'url', e.target.value)}
              placeholder="https://example.com/your-profile"
              className="pr-8"
            />
            {link.url && (
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                {isLinkAnalyzed(link) && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
                {isLinkFailed(link) && (
                  <AlertCircle className="w-4 h-4 text-red-500" />
                )}
                {(isLinkProcessing(link) || isProcessingLocally) && (
                  <Loader2 className="w-4 h-4 text-yellow-500 animate-spin" />
                )}
                {!isLinkAnalyzed(link) && !isLinkFailed(link) && !isLinkProcessing(link) && !isProcessingLocally && (
                  <ExternalLink className="w-4 h-4 text-gray-400" />
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor={`link-type-${link.id}`}>Link Type *</Label>
          <Select
            value={link.description || 'Personal portfolio website'} 
            onValueChange={(value) => onUpdate(link.id, 'description', value)}
          >
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Select link type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Personal portfolio website">Personal portfolio website</SelectItem>
              <SelectItem value="Company Profile or website I own">Company Profile or website I own</SelectItem>
              <SelectItem value="Company website I'm employed">Company website I'm employed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        
        <LinkStatusDisplay link={link} />
      </div>

      <LinkAnalysisConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmAnalysis}
        linkUrl={link.url}
      />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={() => {
          onRemove(link.id);
          setShowDeleteDialog(false);
        }}
        itemType="Link"
        itemName={link.title || link.url}
      />
    </>
  );
};

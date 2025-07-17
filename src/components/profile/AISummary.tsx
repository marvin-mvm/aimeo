
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, RefreshCw, Info, Save, Eye, Loader2, CheckCircle, AlertCircle, Plus } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Link } from "@/types/link";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLinkManagementLogic } from "@/hooks/useLinkManagementLogic";
import { useLinkOperations } from "@/hooks/useLinkOperations";
import { LinkAnalysisConfirmDialog } from "./LinkAnalysisConfirmDialog";

interface AISummaryProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  onEditProfile?: () => void;
  isProfileSaved?: boolean;
  profileId?: string;
  onGenerateAI?: () => void;
  generatingAI?: boolean;
}

export const AISummary = ({ 
  profile, 
  onUpdate, 
  onEditProfile, 
  isProfileSaved = false, 
  profileId,
  onGenerateAI,
  generatingAI = false
}: AISummaryProps) => {
  const canGenerateAI = profile.name;
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [selectedLinkId, setSelectedLinkId] = useState<string>('');
  const originalProfileRef = useRef<any>(null);
  const { toast } = useToast();
  
  // Link management hooks
  const { loadingLinks, checkLink } = useLinkOperations();
  const { links, addLink, updateLink, handleCheckLink } = useLinkManagementLogic({
    profile,
    onUpdate,
    profileId
  });

  // Use first link for single link management or create one if none exists
  const currentLink = links[0] || { id: '', url: '', title: '', description: 'Personal portfolio website', scraping_status: 'pending' as const };
  const hasLink = links.length > 0;
  
  // Check if any links have been analyzed (use profile links for AI status)
  const profileLinks = (profile as any).links || [];
  const hasAnalyzedLinks = profileLinks.some((link: Link) => 
    link.scraping_status === 'completed' && link.scraped_content
  );
  
  // Check if there are new analyzed links since last AI generation
  const hasNewAnalyzedContent = (() => {
    // If no AI summary exists or no analyzed links, don't show notification
    if (!profile.aiSummary || !hasAnalyzedLinks) {
      return false;
    }

    const lastAIGeneratedAt = (profile as any).lastAIGeneratedAt;
    
    // If no lastAIGeneratedAt timestamp, show notification if we have analyzed links
    if (!lastAIGeneratedAt) {
      return hasAnalyzedLinks;
    }

    try {
      const lastAIDate = new Date(lastAIGeneratedAt);
      
      // Check if any link was analyzed after the last AI generation
      return profileLinks.some((link: Link) => {
        if (link.scraping_status === 'completed' && link.scraped_at) {
          try {
            const linkAnalyzedDate = new Date(link.scraped_at);
            const isNewer = linkAnalyzedDate > lastAIDate;
            
            console.log('Timestamp comparison:', {
              linkId: link.id,
              linkAnalyzedAt: linkAnalyzedDate.toISOString(),
              lastAIGeneratedAt: lastAIDate.toISOString(),
              isNewer
            });
            
            return isNewer;
          } catch (error) {
            console.error('Error parsing link scraped_at timestamp:', error, link.scraped_at);
            return false;
          }
        }
        return false;
      });
    } catch (error) {
      console.error('Error parsing lastAIGeneratedAt timestamp:', error, lastAIGeneratedAt);
      // If we can't parse the last AI timestamp but have analyzed links, show notification
      return hasAnalyzedLinks;
    }
  })();
  
  const shouldShowRegeneratePrompt = hasNewAnalyzedContent;

  // Initialize the original profile reference
  useEffect(() => {
    if (isProfileSaved && !originalProfileRef.current) {
      originalProfileRef.current = {
        name: profile.name,
        surname: profile.surname,
        age: profile.age,
        country: profile.country
      };
    }
  }, [isProfileSaved, profile]);

  // Detect changes
  useEffect(() => {
    if (!originalProfileRef.current) {
      setHasChanges(false);
      return;
    }

    const currentData = {
      name: profile.name,
      surname: profile.surname,
      age: profile.age,
      country: profile.country
    };

    const hasChanged = JSON.stringify(currentData) !== JSON.stringify(originalProfileRef.current);
    setHasChanges(hasChanged);
  }, [profile.name, profile.surname, profile.age, profile.country]);

  // Ensure we have a link to work with
  useEffect(() => {
    if (!hasLink) {
      addLink();
    }
  }, [hasLink, addLink]);

  const handleSave = async () => {
    if (!isProfileSaved || !profileId) {
      toast({
        title: "Please save your profile first",
        description: "You need to save your basic profile information before updating individual sections.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          name: profile.name,
          surname: profile.surname || null,
          age: profile.age || null,
          country: profile.country || null
        })
        .eq('id', profileId)
        .eq('user_id', session.user.id);

      if (error) throw error;

      // Update the reference
      originalProfileRef.current = {
        name: profile.name,
        surname: profile.surname,
        age: profile.age,
        country: profile.country
      };

      setHasChanges(false);
      toast({
        title: "Success!",
        description: "Professional profile updated successfully.",
      });
    } catch (error: any) {
      console.error('Error saving professional profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  // Link analysis handlers
  const handleAnalyzeClick = () => {
    if (!currentLink.url || currentLink.url.trim() === '') {
      toast({
        title: "Error",
        description: "Please enter a URL first",
        variant: "destructive"
      });
      return;
    }
    setSelectedLinkId(currentLink.id);
    setShowConfirmDialog(true);
  };

  const handleConfirmAnalysis = async () => {
    setShowConfirmDialog(false);
    if (currentLink.id) {
      await handleCheckLink(currentLink.id, checkLink);
    }
  };

  const isLinkAnalyzed = (link: Link): boolean => {
    return link.scraping_status === 'completed' && !!(link.scraped_content && link.scraped_at);
  };

  const isLinkFailed = (link: Link): boolean => {
    return link.scraping_status === 'failed';
  };

  const isLinkProcessing = (link: Link): boolean => {
    return link.scraping_status === 'processing';
  };

  const getAnalyzeButtonText = () => {
    if (loadingLinks.has(currentLink.id) || isLinkProcessing(currentLink)) return "Analyzing...";
    if (isLinkAnalyzed(currentLink)) return "Re-analyze";
    if (isLinkFailed(currentLink)) return "Retry";
    return "Analyze";
  };

  const getAnalyzeButtonIcon = () => {
    if (loadingLinks.has(currentLink.id) || isLinkProcessing(currentLink)) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    if (isLinkAnalyzed(currentLink)) {
      return <CheckCircle className="w-4 h-4 text-green-600" />;
    }
    if (isLinkFailed(currentLink)) {
      return <AlertCircle className="w-4 h-4" />;
    }
    return <Eye className="w-4 h-4" />;
  };

  const isAnalyzeDisabled = loadingLinks.has(currentLink.id) || !currentLink.url || currentLink.url.trim() === '' || isLinkProcessing(currentLink);

  console.log('AISummary notification debug:', {
    hasAISummary: !!profile.aiSummary,
    hasAnalyzedLinks,
    lastAIGeneratedAt: (profile as any).lastAIGeneratedAt,
    completedLinksCount: profileLinks.filter(l => l.scraping_status === 'completed').length,
    linksWithScrapedAt: profileLinks.filter(l => l.scraped_at).map(l => ({
      id: l.id,
      scraped_at: l.scraped_at,
      scraping_status: l.scraping_status
    })),
    hasNewAnalyzedContent,
    shouldShowRegeneratePrompt
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          Professional Profile
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Basic Info Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">First Name *</Label>
            <Input
              id="name"
              value={profile.name}
              onChange={(e) => onUpdate({ name: e.target.value })}
              placeholder="Enter your first name"
            />
          </div>
          <div>
            <Label htmlFor="surname">Last Name</Label>
            <Input
              id="surname"
              value={profile.surname || ''}
              onChange={(e) => onUpdate({ surname: e.target.value })}
              placeholder="Enter your last name"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              type="number"
              min="1"
              max="120"
              value={profile.age || ''}
              onChange={(e) => onUpdate({ age: parseInt(e.target.value) || 0 })}
              placeholder="Enter your age"
            />
          </div>
          <div>
            <Label htmlFor="country">Country</Label>
            <Input
              id="country"
              value={profile.country || ''}
              onChange={(e) => onUpdate({ country: e.target.value })}
              placeholder="Enter your country"
            />
          </div>
        </div>

        {/* Verify Link Section */}
        <div className="space-y-4 pt-4 border-t">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-base">Verify Link</h3>
                <span className="text-sm text-muted-foreground">
                  {links.length}/3 links
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your Shopify, WooCommerce, Bio Site, Company Profile Site, or any website with your domain. Not applicable for links from platform like Amazon, Shopee, Upwork, etc.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={addLink}
              disabled={links.length >= 3}
              className="ml-2"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* URL Input and Analyze Button */}
          <div className="flex gap-2">
            <div className="flex-1">
              <Label htmlFor="link-url">URL</Label>
              <Input
                id="link-url"
                value={currentLink.url}
                onChange={(e) => updateLink(currentLink.id, 'url', e.target.value)}
                placeholder="https://example.com/your-profile"
              />
            </div>
            <div className="flex items-end">
              <Button
                onClick={handleAnalyzeClick}
                disabled={isAnalyzeDisabled}
                variant={isLinkAnalyzed(currentLink) ? "outline" : isLinkFailed(currentLink) ? "destructive" : "default"}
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
                value={currentLink.title || ''}
                onChange={(e) => updateLink(currentLink.id, 'title', e.target.value)}
                placeholder="e.g., My Portfolio Website"
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="link-type">Link Type</Label>
              <Select
                value={currentLink.description || 'Personal portfolio website'} 
                onValueChange={(value) => updateLink(currentLink.id, 'description', value)}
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
          {(isLinkAnalyzed(currentLink) || isLinkFailed(currentLink)) && (
            <div className={`p-3 rounded-lg text-sm ${
              isLinkAnalyzed(currentLink) 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {isLinkAnalyzed(currentLink) ? (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Link analyzed successfully! Content is ready for AI persona generation.</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{currentLink.error_message || 'Failed to analyze link. Please try again.'}</span>
                </div>
              )}
            </div>
          )}
        </div>
        {profile.aiSummary ? (
          <div className="bg-purple-50 p-4 rounded-lg">
            <ResponsiveParagraph size="sm" className="text-gray-700 leading-relaxed text-xs">{profile.aiSummary}</ResponsiveParagraph>
          </div>
        ) : (
          <div className="text-center py-6">
            <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <ResponsiveParagraph className="text-gray-600 mb-4">
              Generate an AI-powered professional persona based on your profile information.
            </ResponsiveParagraph>
          </div>
        )}

        {shouldShowRegeneratePrompt && (
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-2">
              <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">New content analyzed!</p>
                <p>You've analyzed new links since your last persona generation. Consider regenerating your AI persona to include the latest insights.</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex gap-3">
          <Button
            onClick={handleSave}
            disabled={saving || !profile.name || !hasChanges}
            className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save"}
          </Button>
          {onGenerateAI && profile.aiSummary && (
            <Button
              onClick={onGenerateAI}
              disabled={generatingAI || !canGenerateAI}
              variant="outline"
              className="flex-1"
            >
              {generatingAI ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Regenerating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Regenerate
                </>
              )}
            </Button>
          )}
        </div>

        <LinkAnalysisConfirmDialog
          open={showConfirmDialog}
          onOpenChange={setShowConfirmDialog}
          onConfirm={handleConfirmAnalysis}
          linkUrl={currentLink.url}
        />
      </CardContent>
    </Card>
  );
};

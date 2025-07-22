import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Save, Plus } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Link } from "@/types/link";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { LinkManagementModal } from "./LinkManagementModal";

interface AISummaryProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  onEditProfile?: () => void;
  isProfileSaved?: boolean;
  profileId?: string;
  onGenerateAI?: () => void;
  generatingAI?: boolean;
  onHasChanges?: (hasChanges: boolean) => void;
}

export const AISummary = ({ 
  profile, 
  onUpdate, 
  onEditProfile, 
  isProfileSaved = false, 
  profileId,
  onGenerateAI,
  generatingAI = false,
  onHasChanges
}: AISummaryProps) => {
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const originalProfileRef = useRef<any>(null);
  const { toast } = useToast();
  
  // Get links from profile
  const links = (profile as any).links || [];
  
  // Link analysis state
  const [analyzingLinks, setAnalyzingLinks] = useState<Set<string>>(new Set());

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

  // Detect changes (including analyzed links)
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
    
    // Also consider newly analyzed links as changes
    const hasNewAnalyzedLinks = links.some((link: any) => 
      link.scraping_status === 'completed' && link.scraped_at
    );
    
    setHasChanges(hasChanged || hasNewAnalyzedLinks);
    onHasChanges?.(hasChanged || hasNewAnalyzedLinks);
  }, [profile.name, profile.surname, profile.age, profile.country, links, onHasChanges]);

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

  const addLink = () => {
    if (links.length >= 3) return;
    
    const newLink: Link = {
      id: crypto.randomUUID(),
      url: '',
      title: '',
      description: 'Personal portfolio website',
      scraped_content: '',
      content_analysis: null,
      content_summary: '',
      scraped_at: '',
      scraping_status: 'pending',
      error_message: ''
    };
    
    const updatedLinks = [...links, newLink];
    onUpdate({ links: updatedLinks });
  };

  const removeLink = (linkId: string) => {
    const updatedLinks = links.filter((link: Link) => link.id !== linkId);
    onUpdate({ links: updatedLinks });
  };

  const updateLink = (linkId: string, field: keyof Link, value: string) => {
    const updatedLinks = links.map((link: Link) => 
      link.id === linkId ? { ...link, [field]: value } : link
    );
    onUpdate({ links: updatedLinks });
  };

  const handleOpenLinkModal = () => {
    setShowLinkModal(true);
  };

  const isAnalyzing = (linkId: string) => analyzingLinks.has(linkId);

  const analyzeLink = async (linkId: string) => {
    const link = links.find((l: Link) => l.id === linkId);
    if (!link) return;

    if (analyzingLinks.has(linkId)) return;

    setAnalyzingLinks(prev => new Set(prev).add(linkId));

    try {
      // Update link status to processing
      updateLink(linkId, 'scraping_status', 'processing');

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const { data: profileData } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (!profileData) throw new Error('Profile not found');

      const { data, error } = await supabase.functions.invoke('analyze-content', {
        body: {
          profileId: profileData.id,
          links: [{
            id: linkId,
            url: link.url,
            title: link.title,
            description: link.description
          }]
        }
      });

      if (error) throw error;

      // Fetch updated link data
      const { data: updatedLinkData, error: linkError } = await supabase
        .from('links')
        .select('*')
        .eq('id', linkId)
        .single();

      if (linkError) throw linkError;

      const updatedLink: Link = {
        id: updatedLinkData.id,
        url: updatedLinkData.url,
        title: updatedLinkData.title || '',
        description: updatedLinkData.description || '',
        scraped_content: updatedLinkData.scraped_content || '',
        content_analysis: updatedLinkData.content_analysis,
        content_summary: updatedLinkData.content_summary,
        scraped_at: updatedLinkData.scraped_at || '',
        scraping_status: (updatedLinkData.scraping_status as 'pending' | 'processing' | 'completed' | 'failed') || 'pending',
        error_message: updatedLinkData.error_message
      };

      // Update the link in the links array
      const updatedLinks = links.map((l: Link) => 
        l.id === linkId ? updatedLink : l
      );
      onUpdate({ links: updatedLinks });

      toast({
        title: "Link Analyzed",
        description: "Successfully analyzed the content from your link!",
      });

    } catch (error: any) {
      console.error('Error analyzing link:', error);
      updateLink(linkId, 'scraping_status', 'failed');
      updateLink(linkId, 'error_message', error.message || 'Failed to analyze link');

      toast({
        title: "Error",
        description: "Failed to analyze the link. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAnalyzingLinks(prev => {
        const newSet = new Set(prev);
        newSet.delete(linkId);
        return newSet;
      });
    }
  };

  return (
    <>
      <Card className="h-full flex flex-col bg-gradient-to-br from-slate-50/50 to-blue-50/50 backdrop-blur-sm border border-white/20 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-purple-600">✨</span>
            Professional Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 flex-1 overflow-auto">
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
                onClick={handleOpenLinkModal}
                className="ml-2"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          {/* Show regenerate prompt if there are changes and AI summary exists */}
          {hasChanges && profile.aiSummary && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs text-green-700 font-medium">
                New profile update detected - regenerate persona for latest information
              </p>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              disabled={saving || !profile.name || !hasChanges}
              className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save"}
            </Button>
            
            {/* Regenerate AI Persona Button */}
            {profile.aiSummary && onGenerateAI && (
              <Button
                onClick={onGenerateAI}
                disabled={generatingAI}
                variant="outline"
                className="px-4"
              >
                {generatingAI ? (
                  <>
                    <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Updating...
                  </>
                ) : (
                  <>
                    <span className="text-purple-600 mr-2">✨</span>
                    Regenerate
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <LinkManagementModal
        open={showLinkModal}
        onOpenChange={setShowLinkModal}
        links={links}
        onAddLink={addLink}
        onUpdateLink={updateLink}
        onRemoveLink={removeLink}
        onAnalyzeLink={analyzeLink}
        isAnalyzing={isAnalyzing}
      />
    </>
  );
};
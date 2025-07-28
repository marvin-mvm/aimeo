import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Link, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialLink, ProfileData } from "@/types/profile";
import { SocialLinkItem } from "./social/SocialLinkItem";
import { SlugEditor } from "./SlugEditor";
import { useSocialLinksDatabase } from "@/hooks/useSocialLinksDatabase";
import { useToast } from "@/hooks/use-toast";

const SOCIAL_PLATFORMS = [
  'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 'Twitter/X', 'Discord', 'Telegram', 'WhatsApp', 'Snapchat'
];

interface SocialLinksURLDisplayProps {
  profile: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
  activeTab?: 'social' | 'url';
  onTabChange?: (tab: 'social' | 'url') => void;
}

export const SocialLinksURLDisplay = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId,
  activeTab: initialActiveTab = 'social',
  onTabChange
}: SocialLinksURLDisplayProps) => {
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'social' | 'url'>(initialActiveTab);
  const { saveSocialLinksToDatabase } = useSocialLinksDatabase();
  const { toast } = useToast();

  // Filter social links from socialLinks array
  const socialLinks = profile.socialLinks.filter(link => 
    SOCIAL_PLATFORMS.includes(link.platform) || link.platform === ''
  );

  const updateSocialLinkField = (id: string, field: keyof SocialLink, value: string) => {
    const updatedSocialLinks = profile.socialLinks.map(link => 
      link.id === id ? { ...link, [field]: value } : link
    );
    
    if (onUpdate) {
      onUpdate({
        socialLinks: updatedSocialLinks
      });
    }
  };

  const addSocialLink = () => {
    if (socialLinks.length >= 5) return;
    
    const newLink: SocialLink = {
      id: crypto.randomUUID(),
      platform: '',
      url: ''
    };
    
    if (onUpdate) {
      onUpdate({
        socialLinks: [...profile.socialLinks, newLink]
      });
    }
  };

  const removeSocialLink = (id: string) => {
    if (onUpdate) {
      onUpdate({
        socialLinks: profile.socialLinks.filter(link => link.id !== id)
      });
    }
  };

  const canAddMore = socialLinks.length < 5;

  const handleSave = async () => {
    if (!isProfileSaved || !profileId) {
      toast({
        title: "Error",
        description: "Please save your basic profile information first.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      await saveSocialLinksToDatabase(socialLinks, profileId);
      toast({
        title: "Success",
        description: "Social links saved successfully!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save social links.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  // Filter out links with empty URLs or platforms for validation display
  const validLinks = socialLinks.filter(link => 
    link.url.trim() !== '' && link.platform.trim() !== ''
  );
  const hasChangesToSave = validLinks.length > 0;

  const renderSocialLinksContent = () => (
    <div className="space-y-4">
      {/* Header with counter and save button */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">
          {validLinks.length} valid links
        </span>
        {isProfileSaved && hasChangesToSave && (
          <Button
            onClick={handleSave}
            disabled={saving}
            size="sm"
            variant="default"
          >
            <Save className="w-4 h-4 mr-1" />
            {saving ? "Saving..." : "Save"}
          </Button>
        )}
      </div>

      {/* Social Links List */}
      <div className="space-y-3">
        {socialLinks.map((link) => (
          <SocialLinkItem
            key={link.id}
            link={link}
            onUpdate={(field, value) => updateSocialLinkField(link.id, field, value)}
            onRemove={() => removeSocialLink(link.id)}
          />
        ))}
        
        {canAddMore && (
          <Button
            variant="outline"
            onClick={addSocialLink}
            className="w-full"
            type="button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Social Link
          </Button>
        )}
        
        {!canAddMore && (
          <p className="text-sm text-gray-500 text-center">
            Maximum of 5 social links reached
          </p>
        )}

        {!isProfileSaved && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              Save your basic profile information first to enable saving social links.
            </p>
          </div>
        )}

        {socialLinks.some(link => 
          (link.url.trim() === '' && link.platform !== '') || 
          (link.platform.trim() === '' && link.url !== '')
        ) && (
          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
            <p className="text-sm text-indigo-800">
              Links with empty URLs or platforms will not be saved. Please fill in both fields or remove the link.
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderUrlContent = () => (
    <div className="space-y-4">
      <SlugEditor 
        profile={profile} 
        profileId={profileId} 
        isProfileSaved={isProfileSaved}
        compact={true}
      />
    </div>
  );

  const handleTabChange = (tab: 'social' | 'url') => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  return (
    <Card className="w-full animate-fade-in">
      <CardContent className="p-6">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Social Links
            </TabsTrigger>
            <TabsTrigger value="url" className="flex items-center gap-2">
              <Link className="w-4 h-4" />
              My URL
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="social" className="mt-4">
            {renderSocialLinksContent()}
          </TabsContent>
          
          <TabsContent value="url" className="mt-4">
            {renderUrlContent()}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
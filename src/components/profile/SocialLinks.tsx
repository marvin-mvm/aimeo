
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Save } from "lucide-react";
import { SocialLink, ProfileData } from "@/types/profile";
import { SocialLinkItem } from "./social/SocialLinkItem";
import { useSocialLinksDatabase } from "@/hooks/useSocialLinksDatabase";
import { useToast } from "@/hooks/use-toast";

const SOCIAL_PLATFORMS = [
  'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 'Twitter/X', 'Discord', 'Telegram', 'WhatsApp', 'Snapchat'
];

interface SocialLinksProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
}

export const SocialLinks = ({ profile, onUpdate, isProfileSaved, profileId, hideHeader = false }: SocialLinksProps) => {
  const [saving, setSaving] = useState(false);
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
    
    onUpdate({
      socialLinks: updatedSocialLinks
    });
  };

  const addSocialLink = () => {
    if (socialLinks.length >= 5) return;
    
    const newLink: SocialLink = {
      id: crypto.randomUUID(),
      platform: '',
      url: ''
    };
    
    onUpdate({
      socialLinks: [...profile.socialLinks, newLink]
    });
  };

  const removeSocialLink = (id: string) => {
    onUpdate({
      socialLinks: profile.socialLinks.filter(link => link.id !== id)
    });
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

  return (
    <Card>
      {!hideHeader && (
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Social Links
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">
                {validLinks.length}/5 valid links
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
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-4">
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
              Add Social Link (10 points each)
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
            <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <p className="text-sm text-orange-800">
                Links with empty URLs or platforms will not be saved. Please fill in both fields or remove the link.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

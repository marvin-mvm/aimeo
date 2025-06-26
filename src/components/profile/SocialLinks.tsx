
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { SocialLink, ProfileData } from "@/types/profile";
import { SocialLinkItem } from "./social/SocialLinkItem";
import { useSocialLinkVerification } from "@/hooks/useSocialLinkVerification";

const SOCIAL_PLATFORMS = [
  'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 'Twitter/X', 'Discord', 'Telegram', 'WhatsApp', 'Snapchat'
];

interface SocialLinksProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
}

export const SocialLinks = ({ profile, onUpdate }: SocialLinksProps) => {
  // Filter social links from socialLinks array
  const socialLinks = profile.socialLinks.filter(link => 
    SOCIAL_PLATFORMS.includes(link.platform) || (link.platform === '' && link.verification_status !== undefined)
  );

  const updateSocialLink = (id: string, field: keyof SocialLink, value: string) => {
    onUpdate({
      socialLinks: profile.socialLinks.map(link =>
        link.id === id ? { ...link, [field]: value } : link
      )
    });
  };

  const { generatingCodes, verifyingLinks, handleGenerateCode, handleVerification } = useSocialLinkVerification(socialLinks, updateSocialLink);

  const addSocialLink = () => {
    console.log('Adding social link, current count:', socialLinks.length);
    if (socialLinks.length >= 5) {
      console.log('Cannot add more social links, limit reached');
      return;
    }
    
    // Generate a proper UUID-like ID
    const newLink: SocialLink = {
      id: crypto.randomUUID(),
      platform: '',
      url: '',
      verification_status: 'unverified'
    };
    
    console.log('Creating new social link:', newLink);
    const updatedSocialLinks = [...profile.socialLinks, newLink];
    console.log('Updated social links array:', updatedSocialLinks);
    
    onUpdate({
      socialLinks: updatedSocialLinks
    });
  };

  const removeSocialLink = (id: string) => {
    onUpdate({
      socialLinks: profile.socialLinks.filter(link => link.id !== id)
    });
  };

  const canAddMore = socialLinks.length < 5;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Social Links
          <span className="text-sm text-gray-500">
            {socialLinks.length}/5 links
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {socialLinks.map((link) => (
          <SocialLinkItem
            key={link.id}
            link={link}
            isGenerating={generatingCodes.has(link.id)}
            isVerifying={verifyingLinks.has(link.id)}
            onUpdate={(field, value) => updateSocialLink(link.id, field, value)}
            onRemove={() => removeSocialLink(link.id)}
            onGenerateCode={() => handleGenerateCode(link)}
            onVerify={() => handleVerification(link)}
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
      </CardContent>
    </Card>
  );
};

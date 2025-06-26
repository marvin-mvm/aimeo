
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, X } from "lucide-react";
import { SocialLink, ProfileData } from "@/types/profile";

const BUSINESS_PLATFORMS = [
  'Shopify', 'Amazon', 'Shopee', 'Lazada', 'Airbnb', 'Etsy', 'eBay', 'Website', 'Portfolio', 'Other'
];

interface BusinessLinksProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
}

export const BusinessLinks = ({ profile, onUpdate }: BusinessLinksProps) => {
  // Filter business links from socialLinks array - include empty platform links without verification_status (business links)
  const businessLinks = profile.socialLinks.filter(link => 
    BUSINESS_PLATFORMS.includes(link.platform) || (link.platform === '' && link.verification_status === undefined)
  );

  const addBusinessLink = () => {
    console.log('Adding business link, current count:', businessLinks.length);
    if (businessLinks.length >= 5) {
      console.log('Cannot add more business links, limit reached');
      return;
    }
    
    // Generate a proper UUID-like ID
    const newLink: SocialLink = {
      id: crypto.randomUUID(),
      platform: '',
      url: ''
      // Note: no verification_status for business links
    };
    
    console.log('Creating new business link:', newLink);
    const updatedSocialLinks = [...profile.socialLinks, newLink];
    console.log('Updated social links array:', updatedSocialLinks);
    
    onUpdate({
      socialLinks: updatedSocialLinks
    });
  };

  const updateBusinessLink = (id: string, field: keyof SocialLink, value: string) => {
    onUpdate({
      socialLinks: profile.socialLinks.map(link =>
        link.id === id ? { ...link, [field]: value } : link
      )
    });
  };

  const removeBusinessLink = (id: string) => {
    onUpdate({
      socialLinks: profile.socialLinks.filter(link => link.id !== id)
    });
  };

  const canAddMore = businessLinks.length < 5;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Business Links
          <span className="text-sm text-gray-500">
            {businessLinks.length}/5 links
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {businessLinks.map((link) => (
          <div key={link.id} className="flex items-center space-x-2">
            <select
              value={link.platform}
              onChange={(e) => updateBusinessLink(link.id, 'platform', e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="">Select Platform</option>
              {BUSINESS_PLATFORMS.map(platform => (
                <option key={platform} value={platform}>{platform}</option>
              ))}
            </select>
            <Input
              value={link.url}
              onChange={(e) => updateBusinessLink(link.id, 'url', e.target.value)}
              placeholder="https://..."
              className="flex-1"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => removeBusinessLink(link.id)}
              type="button"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        ))}
        
        {canAddMore && (
          <Button
            variant="outline"
            onClick={addBusinessLink}
            className="w-full"
            type="button"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Business Link (10 points each)
          </Button>
        )}
        
        {!canAddMore && (
          <p className="text-sm text-gray-500 text-center">
            Maximum of 5 business links reached
          </p>
        )}
      </CardContent>
    </Card>
  );
};

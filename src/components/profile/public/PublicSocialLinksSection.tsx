import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SocialLink {
  id: string;
  url: string;
  platform: string;
}

interface PublicSocialLinksSectionProps {
  socialLinks: SocialLink[];
}

export const PublicSocialLinksSection = ({ socialLinks }: PublicSocialLinksSectionProps) => {
  console.log('PublicSocialLinksSection received socialLinks:', socialLinks);
  console.log('Social links count in component:', socialLinks?.length);
  
  if (!socialLinks || socialLinks.length === 0) {
    console.log('No social links to display - returning null');
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-teal-100 rounded-lg">
          <Link2 className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Social Links</h2>
          <p className="text-gray-600 text-sm">{socialLinks.length} social link{socialLinks.length !== 1 ? 's' : ''} shared</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {socialLinks.map((link) => (
          <PublicSocialLinkCard key={link.id} link={link} />
        ))}
      </div>
    </div>
  );
};

interface PublicSocialLinkCardProps {
  link: SocialLink;
}

const PublicSocialLinkCard = ({ link }: PublicSocialLinkCardProps) => {
  const getPlatformDisplayName = (platform: string) => {
    // Handle common platform variations
    const platformMap: { [key: string]: string } = {
      'twitter/x': 'Twitter/X',
      'twitter': 'Twitter/X',
      'x': 'Twitter/X',
      'linkedin': 'LinkedIn',
      'facebook': 'Facebook',
      'instagram': 'Instagram',
      'youtube': 'YouTube',
      'tiktok': 'TikTok',
      'discord': 'Discord',
      'telegram': 'Telegram',
      'whatsapp': 'WhatsApp',
      'snapchat': 'Snapchat'
    };
    
    return platformMap[platform.toLowerCase()] || platform;
  };

  return (
    <Card className="group h-full overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white border-0 shadow-lg">
      <CardContent className="p-6 flex flex-col h-full space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-teal-500" />
            <h4 className="font-bold text-lg text-gray-900 line-clamp-2 leading-tight">
              {getPlatformDisplayName(link.platform)}
            </h4>
          </div>
          <Badge variant="outline" className="w-fit text-xs">
            Social Platform
          </Badge>
        </div>
        
        <p className="text-gray-600 text-sm flex-1 line-clamp-3 leading-relaxed">
          Connect with me on {getPlatformDisplayName(link.platform)}
        </p>
        
        <div className="pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full group-hover:bg-teal-50 group-hover:border-teal-200 hover:text-indigo-700 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              window.open(link.url, '_blank');
            }}
          >
            Visit Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SocialLink {
  id: string;
  url: string;
  title?: string;
  description?: string;
}

interface PublicSocialLinksSectionProps {
  socialLinks: SocialLink[];
}

export const PublicSocialLinksSection = ({ socialLinks }: PublicSocialLinksSectionProps) => {
  if (!socialLinks || socialLinks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-teal-100 rounded-lg">
          <Link2 className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Links & Portfolio</h2>
          <p className="text-gray-600 text-sm">{socialLinks.length} link{socialLinks.length !== 1 ? 's' : ''} shared</p>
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
  const getDomainFromUrl = (url: string) => {
    try {
      const domain = new URL(url).hostname.replace('www.', '');
      return domain.charAt(0).toUpperCase() + domain.slice(1);
    } catch {
      return 'Link';
    }
  };

  return (
    <Card className="group h-full overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white border-0 shadow-lg">
      <CardContent className="p-6 flex flex-col h-full space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-teal-500" />
            <h4 className="font-bold text-lg text-gray-900 line-clamp-2 leading-tight">
              {link.title || getDomainFromUrl(link.url)}
            </h4>
          </div>
          <Badge variant="outline" className="w-fit text-xs">
            {getDomainFromUrl(link.url)}
          </Badge>
        </div>
        
        {link.description && (
          <p className="text-gray-600 text-sm flex-1 line-clamp-3 leading-relaxed">
            {link.description}
          </p>
        )}
        
        <div className="pt-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full group-hover:bg-teal-50 group-hover:border-teal-200 transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              window.open(link.url, '_blank');
            }}
          >
            Visit Link
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
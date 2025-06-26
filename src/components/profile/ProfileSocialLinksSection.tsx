
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink, Check, Loader, AlertCircle } from "lucide-react";

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  verification_status?: 'unverified' | 'pending' | 'verified' | 'failed';
}

interface ProfileSocialLinksSectionProps {
  socialLinks: SocialLink[];
}

export const ProfileSocialLinksSection = ({ socialLinks }: ProfileSocialLinksSectionProps) => {
  const getVerificationIcon = (status?: string) => {
    switch (status) {
      case 'verified':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Loader className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Social Links ({socialLinks.length})</CardTitle>
      </CardHeader>
      <CardContent>
        {socialLinks.length > 0 ? (
          <div className="grid gap-3">
            {socialLinks.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 flex-1">
                  <span className="font-medium capitalize">{link.platform}</span>
                  {getVerificationIcon(link.verification_status)}
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-4">No social links to display</p>
        )}
      </CardContent>
    </Card>
  );
};

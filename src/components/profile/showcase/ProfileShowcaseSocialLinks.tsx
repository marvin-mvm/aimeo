import { Users, ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";

interface ProfileShowcaseSocialLinksProps {
  profile: ProfileData;
}

export const ProfileShowcaseSocialLinks = ({ profile }: ProfileShowcaseSocialLinksProps) => {
  // Get social links that have URLs
  const socialLinks = profile.socialLinks?.filter(link => link.url) || [];
  
  if (socialLinks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Users className="w-3 h-3 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-medium">
          Social Channels:
        </span>
      </div>
      <div className="space-y-1">
        {socialLinks.slice(0, 3).map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[hsl(var(--persona-primary))] hover:text-[hsl(var(--persona-primary-dark))] transition-colors group"
          >
            <ExternalLink className="w-3 h-3 opacity-70 group-hover:opacity-100" />
            <span className="truncate flex-1">
              {link.platform || new URL(link.url).hostname}
            </span>
          </a>
        ))}
        {socialLinks.length > 3 && (
          <p className="text-xs text-muted-foreground">
            +{socialLinks.length - 3} more channels
          </p>
        )}
      </div>
    </div>
  );
};
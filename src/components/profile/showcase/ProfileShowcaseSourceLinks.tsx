import { ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";

interface ProfileShowcaseSourceLinksProps {
  profile: ProfileData;
}

export const ProfileShowcaseSourceLinks = ({ profile }: ProfileShowcaseSourceLinksProps) => {
  // Get analyzed links that were used for AI generation
  const analyzedLinks = profile.links?.filter(link => link.scraped_at) || [];
  
  if (!profile.aiSummary || analyzedLinks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-1">
      {analyzedLinks.slice(0, 3).map((link) => (
          <a
            key={link.id}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-[hsl(var(--persona-primary))] hover:text-[hsl(var(--persona-primary-dark))] transition-colors group"
          >
            <ExternalLink className="w-3 h-3 opacity-70 group-hover:opacity-100" />
            <span className="truncate flex-1">
              {link.title || new URL(link.url).hostname}
            </span>
          </a>
      ))}
      {analyzedLinks.length > 3 && (
        <p className="text-xs text-muted-foreground">
          +{analyzedLinks.length - 3} more sources
        </p>
      )}
    </div>
  );
};
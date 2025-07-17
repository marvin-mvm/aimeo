import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, ThumbsUp } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { EditableProfilePhoto } from "../EditableProfilePhoto";

interface ProfileShowcaseHeaderProps {
  profile: ProfileData;
  points: number;
  onUpdate?: (updates: Partial<ProfileData>) => void;
}

export const ProfileShowcaseHeader = ({ profile, points, onUpdate }: ProfileShowcaseHeaderProps) => {
  const getDisplayName = () => {
    if (profile.name && profile.surname) {
      return `${profile.name} ${profile.surname}`;
    }
    return profile.name || 'Your Name';
  };

  const getInitials = () => {
    if (profile.name && profile.surname) {
      return `${profile.name[0]}${profile.surname[0]}`;
    }
    return profile.name ? profile.name[0] : 'U';
  };

  return (
    <div className="flex items-start gap-4">
      {onUpdate ? (
        <EditableProfilePhoto 
          profile={profile} 
          onUpdate={onUpdate}
          size="lg"
        />
      ) : (
        <Avatar className="h-20 w-20 border-4 border-background shadow-lg ring-2 ring-primary/20">
          <AvatarImage src={profile.avatar_url || ''} />
          <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-xl font-bold">
            {getInitials()}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className="flex-1 space-y-2">
        <div>
          <h3 className="text-2xl font-bold text-foreground">{getDisplayName()}</h3>
          {profile.country && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{profile.country}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-slate-200 px-2 py-0.5">
            <span className="text-xs font-medium mr-1">Aimeo Likes</span>
            <ThumbsUp className="h-3 w-3 text-blue-600 mr-1" />
            <span className="text-xs font-semibold">247</span>
          </Badge>
        </div>
      </div>
    </div>
  );
};
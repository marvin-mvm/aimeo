
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { EditableProfilePhoto } from "../EditableProfilePhoto";
import { ProfileShowcaseSourceLinks } from "./ProfileShowcaseSourceLinks";

interface ProfileShowcaseHeaderProps {
  profile: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
}

export const ProfileShowcaseHeader = ({ profile, onUpdate }: ProfileShowcaseHeaderProps) => {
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
        <ProfileShowcaseSourceLinks profile={profile} />
      </div>
    </div>
  );
};


// DEPRECATED: This component is not currently in use. 
// The actual persona search results use ProfileShowcaseCard with isMinimalist={true} prop.
// This file is kept for reference but should not be modified.

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, ExternalLink } from "lucide-react";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ProfileMatch } from "@/types/chat";

// Import profile images
import profile1 from "@/assets/profile-1.jpg";
import profile2 from "@/assets/profile-2.jpg";
import profile3 from "@/assets/profile-3.jpg";
import profile4 from "@/assets/profile-4.jpg";
import isaacNewtonPortrait from "@/assets/isaac-newton-portrait.jpg";

interface ProfileCardProps {
  profile: ProfileMatch;
  onViewProfile: (profileId: string) => void;
}

export const ProfileCard = ({ profile, onViewProfile }: ProfileCardProps) => {
  const getDisplayName = (profile: ProfileMatch) => {
    if (profile.surname) return `${profile.name} ${profile.surname}`;
    return profile.name;
  };

  const getInitials = () => {
    if (profile.name && profile.surname) {
      return `${profile.name[0]}${profile.surname[0]}`;
    }
    return profile.name ? profile.name[0] : 'U';
  };

  const getProfileImage = () => {
    // Check if this is Isaac Newton's profile (you can identify by name or a specific ID)
    if (profile.name?.toLowerCase().includes('newton') || profile.name?.toLowerCase().includes('isaac')) {
      return isaacNewtonPortrait;
    }
    const profileImages = [profile1, profile2, profile3, profile4];
    return profileImages[(profile.id.charCodeAt(0) % 4)];
  };

  return (
    <Card className="group relative overflow-hidden bg-white border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.01] mb-3">
      <CardContent className="p-4">
        {/* Header Section */}
        <div className="flex items-start gap-4 mb-4">
          <Avatar className="h-16 w-16 border-4 border-slate-100 shadow-lg">
            <AvatarImage src={getProfileImage()} />
            <AvatarFallback className="bg-gradient-to-br from-slate-700 to-slate-900 text-white text-xl font-bold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-slate-900 mb-1">{getDisplayName(profile)}</h3>
            {profile.country && (
              <div className="flex items-center gap-1 text-[10px] text-slate-600 mb-3">
                <MapPin className="h-3 w-3" />
                <span>{profile.country}</span>
              </div>
            )}
            
            {/* Links Section */}
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] text-purple-600">
                <ExternalLink className="h-3 w-3" />
                <span>frp.mystrikingly.com</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-purple-600">
                <ExternalLink className="h-3 w-3" />
                <span>onyxepoxy.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Work Description */}
        {profile.bio && (
          <div className="mb-4">
            <ResponsiveParagraph className="text-[10px] text-slate-700 leading-relaxed">
              {profile.bio.length > 120 ? `${profile.bio.substring(0, 120)}...` : profile.bio}
            </ResponsiveParagraph>
          </div>
        )}

        {/* AI Persona Button */}
        <div className="flex justify-start">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onViewProfile(profile.id)}
            className="text-slate-600 border-slate-300 hover:bg-slate-50 hover:text-indigo-700"
          >
            AI Persona
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, ThumbsUp, ExternalLink, DollarSign } from "lucide-react";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ProfileMatch } from "@/types/chat";

// Import profile images
import profile1 from "@/assets/profile-1.jpg";
import profile2 from "@/assets/profile-2.jpg";
import profile3 from "@/assets/profile-3.jpg";
import profile4 from "@/assets/profile-4.jpg";
import isaacNewtonPortrait from "@/assets/isaac-newton-portrait.jpg";

interface ServiceCardProps {
  profile: ProfileMatch;
  onViewProfile: (profileId: string) => void;
}

export const ServiceCard = ({ profile, onViewProfile }: ServiceCardProps) => {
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
    // Check if this is Isaac Newton's profile
    if (profile.name?.toLowerCase().includes('newton') || profile.name?.toLowerCase().includes('isaac')) {
      return isaacNewtonPortrait;
    }
    const profileImages = [profile1, profile2, profile3, profile4];
    return profileImages[(profile.id.charCodeAt(0) % 4)];
  };

  // Check if services exist and is an array
  const services = profile.services || [];

  return (
    <Card className="group relative overflow-hidden bg-white border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-[1.02] mb-3 h-full">
      <div className="p-3 sm:p-4 md:p-6 h-full">
        <CardContent className="p-0 space-y-3 sm:space-y-4 md:space-y-6 flex flex-col h-full">
          {/* Header Section */}
          <div className="flex items-start gap-2 sm:gap-3 md:gap-4">
            <Avatar className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20 border-2 sm:border-3 md:border-4 border-background shadow-lg ring-1 sm:ring-2 ring-primary/20">
              <AvatarImage src={getProfileImage()} />
              <AvatarFallback className="bg-gradient-to-br from-slate-700 to-slate-900 text-white text-sm sm:text-lg md:text-xl font-bold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 space-y-1 sm:space-y-2 min-w-0">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground truncate">{getDisplayName(profile)}</h3>
                  <ExternalLink 
                    className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex-shrink-0" 
                    onClick={() => onViewProfile(profile.id)}
                  />
                </div>
                {profile.country && (
                  <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="truncate">{profile.country}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Services Section */}
          <div className="space-y-2 sm:space-y-3 flex-1">
            <h4 className="text-sm font-semibold text-slate-800">Services Offered</h4>
            
            {services.length > 0 ? (
              <div className="space-y-2">
                {services.slice(0, 3).map((service: any) => (
                  <div 
                    key={service.id} 
                    className="bg-slate-50 p-3 sm:p-4 rounded-lg border border-slate-200 shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <h5 className="font-semibold text-sm sm:text-base text-slate-800">{service.title}</h5>
                      {service.price && (
                        <Badge variant="outline" className="ml-2 bg-green-50 text-green-700 border-green-200">
                          <DollarSign className="h-3 w-3 mr-0.5" />
                          {service.price} {service.currency || 'USD'}
                        </Badge>
                      )}
                    </div>
                    
                    {service.description && (
                      <ResponsiveParagraph className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                        {service.description.length > 100 
                          ? `${service.description.substring(0, 100)}...` 
                          : service.description}
                      </ResponsiveParagraph>
                    )}
                  </div>
                ))}
                
                {services.length > 3 && (
                  <div className="text-xs text-center text-slate-500">
                    + {services.length - 3} more services
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 p-3 sm:p-4 rounded-lg border border-slate-200 text-center text-sm text-slate-500">
                No services information available
              </div>
            )}
          </div>

          {/* AI Summary Section - Shortened */}
          {profile.ai_summary && (
            <div className="space-y-1">
              <h4 className="text-xs sm:text-sm font-semibold text-slate-800">About Provider</h4>
              <ResponsiveParagraph className="text-xs text-slate-600 leading-relaxed">
                {profile.ai_summary.length > 120 
                  ? `${profile.ai_summary.substring(0, 120)}...` 
                  : profile.ai_summary}
              </ResponsiveParagraph>
            </div>
          )}

          {/* Action Button */}
          <Button 
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white group-hover:from-blue-700 group-hover:to-indigo-700 transition-all"
            onClick={() => onViewProfile(profile.id)}
          >
            View Full Profile
          </Button>
        </CardContent>
      </div>
    </Card>
  );
};
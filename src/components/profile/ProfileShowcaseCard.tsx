
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { 
  ProfileShowcaseHeader,
  ProfileShowcaseAISummary
} from "./showcase";

interface ProfileShowcaseCardProps {
  profile: ProfileData;
  mockStats: {
    totalProducts: number;
    totalOffers: number;
    totalAsks: number;
    totalProjects: number;
  };
  onGenerateAI?: () => void;
  generatingAI?: boolean;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  hasProfileChanges?: boolean;
  isMinimalist?: boolean; // New prop to control minimalist display
  onViewProfile?: (profileId: string) => void; // New prop for viewing profile
  profileId?: string; // Profile ID for callback
}

export const ProfileShowcaseCard = ({ 
  profile, 
  mockStats,
  onGenerateAI,
  generatingAI,
  onUpdate,
  hasProfileChanges = false,
  isMinimalist = false,
  onViewProfile,
  profileId
}: ProfileShowcaseCardProps) => {
  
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

  // Minimalist version for AI search results
  if (isMinimalist) {
    return (
      <Card className="group relative overflow-hidden bg-white border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.01] mb-3">
        <CardContent className="p-4 flex flex-col h-full">
          {/* Header Section */}
          <div className="flex items-start gap-4 mb-4">
            <Avatar className="h-16 w-16 border-4 border-slate-100 shadow-lg">
              <AvatarImage src={profile.avatar_url || ''} />
              <AvatarFallback className="bg-gradient-to-br from-slate-700 to-slate-900 text-white text-xl font-bold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-slate-900 mb-1">{getDisplayName()}</h3>
              {profile.country && (
                <div className="flex items-center gap-1 text-xs text-slate-600 mb-3">
                  <MapPin className="h-3 w-3" />
                  <span>{profile.country}</span>
                </div>
              )}
              
              {/* Links Section - Dynamic from user's actual links */}
               {profile.links && Array.isArray(profile.links) && profile.links.length > 0 && (
                 <div className="space-y-1">
                   {profile.links.slice(0, 2).map((link, index) => {
                     if (!link || !link.url) return null;
                     try {
                       const hostname = new URL(link.url).hostname;
                       return (
                         <div key={link.id || index} className="flex items-center gap-2 text-xs text-purple-600">
                           <ExternalLink className="h-2.5 w-2.5" />
                           <span className="truncate">
                             {link.title || hostname}
                           </span>
                         </div>
                       );
                     } catch {
                       return (
                         <div key={link.id || index} className="flex items-center gap-2 text-xs text-purple-600">
                           <ExternalLink className="h-2.5 w-2.5" />
                           <span className="truncate">
                             {link.title || 'Link'}
                           </span>
                         </div>
                       );
                     }
                   })}
                   {profile.links.length > 2 && (
                    <div className="text-[10px] text-slate-500">
                      +{profile.links.length - 2} more sources
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

           {/* Work Description - Flexible height */}
           <div className="flex-1 mb-4">
              {(profile.workDescription || profile.bio) && (
                <p className="text-sm text-slate-700 leading-relaxed">
                  {(() => {
                    const description = profile.workDescription || profile.bio || '';
                    return description.length > 150 ? `${description.substring(0, 150)}...` : description;
                  })()}
                </p>
              )}
           </div>

           {/* Persona Button - Centered at bottom */}
           <div className="flex justify-center">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onViewProfile?.(profileId || profile.name || 'unknown')}
                className="text-black border-slate-300 hover:bg-slate-50 hover:text-indigo-700"
              >
               Persona
             </Button>
           </div>
        </CardContent>
      </Card>
    );
  }

  // Default version for other contexts
  return (
    <Card className="relative overflow-hidden bg-white border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-[1.02]">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50/30 via-transparent to-gray-100/30 opacity-30" />
      
      <CardContent className="relative space-y-4 pt-6">
        <ProfileShowcaseHeader profile={profile} onUpdate={onUpdate} />
        <ProfileShowcaseAISummary 
          profile={profile}
          onGenerateAI={onGenerateAI}
          generatingAI={generatingAI}
          hasAnalyzedLinks={profile.links?.some(link => link.scraped_at) || false}
          analyzedLinksCount={profile.links?.filter(link => link.scraped_at).length || 0}
          hasProfileChanges={hasProfileChanges}
        />
      </CardContent>
    </Card>
  );
};

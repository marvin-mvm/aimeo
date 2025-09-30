
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, ThumbsUp, ExternalLink } from "lucide-react";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

// Import business platform logos
import shopifyLogo from "@/assets/logos/shopify-logo.png";
import woocommerceLogo from "@/assets/logos/woocommerce-logo.svg";
import amazonLogo from "@/assets/logos/amazon-logo.png";
import upworkLogo from "@/assets/logos/upwork-logo.svg";
import fiverrLogo from "@/assets/logos/fiverr-logo.svg";
import etsyLogo from "@/assets/logos/etsy-logo.svg";

// Import profile images
import profile1 from "@/assets/profile-1.jpg";
import profile2 from "@/assets/profile-2.jpg";
import profile3 from "@/assets/profile-3.jpg";
import profile4 from "@/assets/profile-4.jpg";
import isaacNewtonPortrait from "@/assets/isaac-newton-portrait.jpg";
import marvinMataHeadshot from "@/assets/marvin-mata-headshot.jpg";

interface PublicProfile {
  id: string;
  name: string;
  surname?: string;
  bio?: string;
  country?: string;
  points: number;
  ai_summary?: string;
  project_count: number;
  social_links_count: number;
  slug?: string;
  avatar_url?: string;
}

interface ProfileCardProps {
  profile: PublicProfile;
  onViewProfile: (identifier: string) => void;
}

export const ProfileCard = ({ profile, onViewProfile }: ProfileCardProps) => {
  const getDisplayName = (profile: PublicProfile) => {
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
    console.log('Profile data:', profile.name, profile.surname, profile.avatar_url);
    
    // Check if this is Marvin Mata's profile first (highest priority)
    if (profile.name?.toLowerCase() === 'marvin' && profile.surname?.toLowerCase() === 'mata') {
      console.log('Marvin Mata detected, using uploaded image');
      return '/lovable-uploads/af31b0d9-ff40-43ee-9547-09015efa2b43.png';
    }
    
    // If profile has a custom avatar_url and it's not empty, use it
    if (profile.avatar_url && profile.avatar_url.trim() !== '') {
      console.log('Using profile avatar_url:', profile.avatar_url);
      return profile.avatar_url;
    }
    
    // Check if this is Isaac Newton's profile (you can identify by name or a specific ID)
    if (profile.name?.toLowerCase().includes('newton') || profile.name?.toLowerCase().includes('isaac')) {
      return isaacNewtonPortrait;
    }
    
    const profileImages = [profile1, profile2, profile3, profile4];
    return profileImages[(profile.id.charCodeAt(0) % 4)];
  };

  return (
    <Card className="relative overflow-hidden bg-white border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-[1.02] h-full">
      {/* Content Container */}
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
                  <h3 className="text-base sm:text-lg md:text-xl font-bold text-foreground truncate">{getDisplayName(profile)}</h3>
                  <ExternalLink 
                    className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex-shrink-0" 
                    onClick={() => onViewProfile(profile.slug || profile.id)}
                  />
                </div>
                {profile.country && (
                  <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="truncate">{profile.country}</span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-1 sm:gap-2">
                <Badge variant="secondary" className="bg-slate-100 text-slate-700 border-slate-200 px-1 sm:px-2 py-0.5 text-xs">
                  <span className="text-xs font-medium mr-1 hidden sm:inline">Aimeo Likes</span>
                  <span className="text-xs font-medium mr-1 sm:hidden">Likes</span>
                  <ThumbsUp className="h-2 w-2 sm:h-3 sm:w-3 text-blue-600 mr-1" />
                  <span className="text-xs font-semibold">247</span>
                </Badge>
              </div>
            </div>
          </div>

          {/* AI Persona Section */}
          {profile.ai_summary && (
            <div className="space-y-2 sm:space-y-3 flex-1">
              <div className="bg-slate-50 p-4 sm:p-5 rounded-lg border border-slate-200 shadow-sm">
                <ResponsiveParagraph className="text-xs sm:text-sm text-slate-700 leading-relaxed tracking-tight">
                  {profile.ai_summary.length > 180 ? `${profile.ai_summary.substring(0, 180)}...` : profile.ai_summary}
                </ResponsiveParagraph>
              </div>
            </div>
          )}

          {/* Socials Section */}
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-slate-800 mb-2 sm:mb-3 text-left">Socials</h4>
            <div className="flex gap-2 sm:gap-3 md:gap-4 items-center">
              <Facebook className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer flex-shrink-0" />
              
              {/* X (Twitter) Logo */}
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-slate-800 hover:text-slate-900 transition-colors cursor-pointer flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              
              <Instagram className="w-3 h-3 sm:w-4 sm:h-4 text-pink-600 hover:text-pink-700 transition-colors cursor-pointer flex-shrink-0" />
              
              {/* TikTok Logo - Only the "t" symbol */}
              <svg className="w-3 h-3 sm:w-4 sm:h-4 text-slate-800 hover:text-slate-900 transition-colors cursor-pointer flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.12 20.51a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.16-.26z"/>
              </svg>
              
              <Linkedin className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer flex-shrink-0" />
            </div>
          </div>

          {/* Business / Work Section */}
          <div>
            <h4 className="text-xs sm:text-sm font-semibold text-slate-800 mb-2 sm:mb-3 text-left">Business / Work</h4>
            <div className="flex gap-2 sm:gap-3 md:gap-4 items-center flex-wrap">
              <img src={shopifyLogo} alt="Shopify" className="h-4 sm:h-5.5 object-contain hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0" />
              <img src={woocommerceLogo} alt="WooCommerce" className="h-2.5 sm:h-3.5 object-contain hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0" />
              <img src={amazonLogo} alt="Amazon" className="h-3 sm:h-4 object-contain hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0" />
              <img src={upworkLogo} alt="Upwork" className="h-2.5 sm:h-3.5 object-contain hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0" />
              <img src={fiverrLogo} alt="Fiverr" className="h-3.5 sm:h-4.5 object-contain hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0" />
              <img src={etsyLogo} alt="Etsy" className="h-2.5 sm:h-3.5 object-contain hover:opacity-80 transition-opacity cursor-pointer flex-shrink-0" />
            </div>
          </div>

        </CardContent>
      </div>
    </Card>
  );
};

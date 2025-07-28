import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { MapPin, ExternalLink, DollarSign, ShoppingCart } from "lucide-react";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

// Import profile images
import profile1 from "@/assets/profile-1.jpg";
import profile2 from "@/assets/profile-2.jpg";
import profile3 from "@/assets/profile-3.jpg";
import profile4 from "@/assets/profile-4.jpg";
import isaacNewtonPortrait from "@/assets/isaac-newton-portrait.jpg";

interface IndividualProductCardProps {
  product: any;
  onViewProfile: (profileId: string) => void;
}

export const IndividualProductCard = ({ product, onViewProfile }: IndividualProductCardProps) => {
  const profile = product.profile;
  
  const getDisplayName = () => {
    if (profile?.surname) return `${profile.name} ${profile.surname}`;
    return profile?.name || 'Unknown';
  };

  const getInitials = () => {
    if (profile?.name && profile?.surname) {
      return `${profile.name[0]}${profile.surname[0]}`;
    }
    return profile?.name ? profile.name[0] : 'U';
  };

  const getProfileImage = () => {
    // Check if this is Isaac Newton's profile
    if (profile?.name?.toLowerCase().includes('newton') || profile?.name?.toLowerCase().includes('isaac')) {
      return isaacNewtonPortrait;
    }
    const profileImages = [profile1, profile2, profile3, profile4];
    return profileImages[(profile?.id?.charCodeAt(0) % 4) || 0];
  };

  return (
    <Card className="group relative overflow-hidden bg-white border border-slate-200 shadow-lg hover:shadow-xl transition-all duration-500 hover:scale-[1.02] mb-3 h-full">
      <div className="p-3 sm:p-4 md:p-6 h-full">
        <CardContent className="p-0 space-y-3 sm:space-y-4 md:space-y-6 flex flex-col h-full">
          {/* Product Header */}
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-foreground">{product.title}</h3>
              {product.price && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  <DollarSign className="h-3 w-3 mr-0.5" />
                  {product.price} {product.currency || 'USD'}
                </Badge>
              )}
            </div>
            
            {product.description && (
              <ResponsiveParagraph className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.description}
              </ResponsiveParagraph>
            )}

            {product.external_link && (
              <a
                href={product.external_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
                View Product Details
              </a>
            )}
          </div>

          {/* Seller Section */}
          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <ShoppingCart className="h-3 w-3" />
              <span>Sold by</span>
            </div>
            
            <div className="flex items-start gap-2 sm:gap-3">
              <Avatar className="h-10 w-10 sm:h-12 sm:w-12 border-2 border-background shadow-lg ring-1 ring-primary/20">
                <AvatarImage src={getProfileImage()} />
                <AvatarFallback className="bg-gradient-to-br from-slate-700 to-slate-900 text-white text-sm font-bold">
                  {getInitials()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm sm:text-base font-semibold text-foreground truncate">{getDisplayName()}</h4>
                  <ExternalLink 
                    className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-muted-foreground hover:text-foreground transition-colors cursor-pointer flex-shrink-0" 
                    onClick={() => onViewProfile(profile.id)}
                  />
                </div>
                {profile?.country && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{profile.country}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Seller Summary - Shortened */}
            {profile?.ai_summary && (
              <ResponsiveParagraph className="text-xs text-slate-600 leading-relaxed">
                {profile.ai_summary.length > 100 
                  ? `${profile.ai_summary.substring(0, 100)}...` 
                  : profile.ai_summary}
              </ResponsiveParagraph>
            )}
          </div>

          {/* Action Button */}
          <Button 
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white group-hover:from-blue-700 group-hover:to-indigo-700 transition-all"
            onClick={() => onViewProfile(profile.id)}
          >
            View Seller Profile
          </Button>
        </CardContent>
      </div>
    </Card>
  );
};
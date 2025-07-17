import { Button } from "@/components/ui/button";
import { User, ExternalLink, Handshake } from "lucide-react";
import { ProfileMatch } from "@/types/chat";

interface OfferCardProps {
  profile: ProfileMatch;
  onViewProfile: (profileId: string) => void;
}

export const OfferCard = ({ profile, onViewProfile }: OfferCardProps) => {
  const getDisplayName = (profile: ProfileMatch) => {
    if (profile.surname) return `${profile.name} ${profile.surname}`;
    return profile.name;
  };

  const getLocationText = (profile: ProfileMatch) => {
    return profile.country ? `📍 ${profile.country}` : '';
  };

  const activeOffers = profile.offers?.filter(offer => offer.is_active !== false) || [];

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-3 hover:shadow-md transition-shadow">
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{getDisplayName(profile)}</h4>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">
              {profile.points} points
            </span>
            {getLocationText(profile) && (
              <span className="text-xs">{getLocationText(profile)}</span>
            )}
          </div>
        </div>
      </div>
      
      {/* Display offers */}
      {activeOffers.length > 0 && (
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <Handshake className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-gray-700">
              {activeOffers.length === 1 ? 'Offer' : 'Offers'}:
            </span>
          </div>
          {activeOffers.map((offer) => (
            <div key={offer.id} className="bg-green-50 border border-green-200 rounded-lg p-3 mb-2">
              <p className="text-sm text-gray-800 mb-2">{offer.text}</p>
              {offer.cover_photo_url && (
                <img
                  src={offer.cover_photo_url}
                  alt="Offer cover"
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </div>
          ))}
        </div>
      )}
      
      {profile.ai_summary && (
        <div className="bg-gray-50 p-2 rounded-lg mb-2">
          <p className="text-sm text-gray-700 font-medium mb-1">AI Summary</p>
          <p className="text-xs text-gray-600">{profile.ai_summary}</p>
        </div>
      )}
      
      <div className="flex justify-between items-center text-xs text-gray-500 mb-2">
        <span>{profile.project_count} projects</span>
        <span>{profile.social_links_count} links</span>
      </div>
      
      <Button 
        variant="outline" 
        size="sm" 
        className="w-full"
        onClick={() => onViewProfile(profile.id)}
      >
        <ExternalLink className="w-3 h-3 mr-2" />
        View Full Profile
      </Button>
    </div>
  );
};
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Handshake, ExternalLink, User } from "lucide-react";

interface Offer {
  id: string;
  text: string;
  cover_photo_url?: string;
  contact_link?: string;
  is_active?: boolean;
}

interface ProfileWithOffers {
  id: string;
  name: string;
  surname?: string;
  bio?: string;
  country?: string;
  age?: number;
  points: number;
  ai_summary?: string;
  created_at: string;
  project_count: number;
  social_links_count: number;
  offers?: Offer[];
}

interface IndividualOfferCardProps {
  offer: Offer;
  profile: ProfileWithOffers;
  onViewProfile: (profileId: string) => void;
}

export const IndividualOfferCard = ({ offer, profile, onViewProfile }: IndividualOfferCardProps) => {
  return (
    <Card className="group w-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] h-full flex flex-col">
      <CardContent className="p-4 flex flex-col h-full">
        {offer.cover_photo_url && (
          <div className="aspect-[4/3] w-full bg-gray-100 rounded-md overflow-hidden mb-4 flex-shrink-0">
            <img 
              src={offer.cover_photo_url} 
              alt="Offer cover" 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
        
        <div className="flex flex-col flex-1 space-y-2">
          <div className="flex items-start gap-2 flex-shrink-0">
            <Handshake className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <Badge variant="secondary" className="bg-green-100 text-green-800 mb-2">
                Offer
              </Badge>
            </div>
          </div>
          
          {/* Provider info */}
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100 flex-shrink-0">
            <div className="text-sm text-gray-500">
              by <span className="font-medium text-gray-700">{profile.name} {profile.surname}</span>
              {profile.country && (
                <span className="ml-2 flex items-center gap-1 inline-flex">
                  <MapPin className="w-3 h-3" />
                  <span>{profile.country}</span>
                </span>
              )}
            </div>
          </div>
          
          <p className="text-gray-800 text-sm flex-1 line-clamp-4">
            {offer.text}
          </p>

          {offer.contact_link && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full mt-3 group-hover:bg-green-50 group-hover:border-green-200 transition-colors"
            >
              <a 
                href={offer.contact_link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Respond
              </a>
            </Button>
          )}
          
          <div className="flex gap-2 pt-2 flex-shrink-0">
            <Button 
              onClick={() => onViewProfile(profile.id)} 
              variant="outline"
              size="sm" 
              className="w-full"
            >
              <User className="w-4 h-4 mr-1" />
              <span className="truncate">Persona</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
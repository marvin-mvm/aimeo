import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Handshake, User } from "lucide-react";

interface Offer {
  id: string;
  text: string;
  cover_photo_url?: string;
  contact_link?: string;
  is_active?: boolean;
}

interface Profile {
  id: string;
  name: string;
  surname?: string;
}

interface PublicOfferCardProps {
  offer: Offer;
  profile?: Profile;
  onViewProfile?: (profileId: string) => void;
}

export const PublicOfferCard = ({ offer, profile, onViewProfile }: PublicOfferCardProps) => {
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
        
        <div className="flex flex-col flex-1 space-y-3">
          <div className="flex items-start gap-2 flex-shrink-0">
            <Handshake className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <Badge variant="secondary" className="bg-green-100 text-green-800 mb-2">
                Offer
              </Badge>
            </div>
          </div>
          
          <p className="text-gray-800 text-sm flex-1 line-clamp-4">
            {offer.text}
          </p>

          <div className="flex gap-2 pt-2">
            {offer.contact_link && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="flex-1 group-hover:bg-green-50 group-hover:border-green-200 transition-colors"
              >
                <a 
                  href={offer.contact_link} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  Respond
                </a>
              </Button>
            )}
            {profile && onViewProfile && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 group-hover:bg-gray-50 group-hover:border-gray-200 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewProfile(profile.id);
                }}
              >
                <User className="w-4 h-4 mr-1" />
                Persona
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
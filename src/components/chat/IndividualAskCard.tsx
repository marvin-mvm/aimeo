import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, MessageCircleQuestion, ExternalLink } from "lucide-react";

interface Ask {
  id: string;
  text: string;
  cover_photo_url?: string;
  is_active?: boolean;
}

interface ProfileWithAsks {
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
  asks?: Ask[];
}

interface IndividualAskCardProps {
  ask: Ask;
  profile: ProfileWithAsks;
  onViewProfile: (profileId: string) => void;
}

export const IndividualAskCard = ({ ask, profile, onViewProfile }: IndividualAskCardProps) => {
  return (
    <Card className="w-full max-w-md mx-auto bg-white shadow-lg hover:shadow-xl transition-shadow duration-300 h-[420px] flex flex-col">
      <CardContent className="p-4 flex flex-col h-full">
        {ask.cover_photo_url && (
          <div className="aspect-[4/3] w-full bg-gray-100 rounded-md overflow-hidden mb-4 flex-shrink-0">
            <img 
              src={ask.cover_photo_url} 
              alt="Ask cover" 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
        
        <div className="flex flex-col flex-1 space-y-2">
          <div className="flex items-start gap-2 flex-shrink-0">
            <MessageCircleQuestion className="w-5 h-5 text-orange-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <Badge variant="secondary" className="bg-orange-100 text-orange-800 mb-2">
                Ask
              </Badge>
            </div>
          </div>
          
          {/* Seeker info */}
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
            {ask.text}
          </p>
          
          
          <div className="flex gap-2 pt-2 flex-shrink-0">
            <Button 
              onClick={() => onViewProfile(profile.id)} 
              variant="outline"
              size="sm" 
              className="w-full"
            >
              <ExternalLink className="w-3 h-3 mr-1" />
              <span className="truncate">View Profile</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
import { Button } from "@/components/ui/button";
import { User, ExternalLink, MessageCircleQuestion } from "lucide-react";
import { ProfileMatch } from "@/types/chat";

interface AskCardProps {
  profile: ProfileMatch;
  onViewProfile: (profileId: string) => void;
}

export const AskCard = ({ profile, onViewProfile }: AskCardProps) => {
  const getDisplayName = (profile: ProfileMatch) => {
    if (profile.surname) return `${profile.name} ${profile.surname}`;
    return profile.name;
  };

  const getLocationText = (profile: ProfileMatch) => {
    return profile.country ? `📍 ${profile.country}` : '';
  };

  // Ensure asks exist and filter active ones
  const activeAsks = profile.asks?.filter(ask => ask.is_active !== false) || [];

  // Debug output to help troubleshoot
  console.log('AskCard profile data:', profile);
  console.log('Active asks:', activeAsks);

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-3 hover:shadow-md transition-shadow">
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-red-500 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{getDisplayName(profile)}</h4>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs">
              {profile.points} points
            </span>
            {getLocationText(profile) && (
              <span className="text-xs">{getLocationText(profile)}</span>
            )}
          </div>
        </div>
      </div>
      
      {/* Display asks */}
      {activeAsks && activeAsks.length > 0 ? (
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-2">
            <MessageCircleQuestion className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-gray-700">
              {activeAsks.length === 1 ? 'Ask' : 'Asks'}:
            </span>
          </div>
          {activeAsks.map((ask) => (
            <div key={ask.id} className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-2">
              <p className="text-sm text-gray-800 mb-2">{ask.text}</p>
              {ask.cover_photo_url && (
                <img
                  src={ask.cover_photo_url}
                  alt="Ask cover"
                  className="w-full h-32 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="mb-3 bg-orange-50 border border-orange-200 rounded-lg p-3">
          <p className="text-sm text-center text-gray-500">No asks available</p>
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
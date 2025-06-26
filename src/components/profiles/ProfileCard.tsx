
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, User } from "lucide-react";

interface PublicProfile {
  id: string;
  name: string;
  surname?: string;
  nickname?: string;
  bio?: string;
  work_description?: string;
  country?: string;
  points: number;
  ai_summary?: string;
  project_count: number;
  social_links_count: number;
}

interface ProfileCardProps {
  profile: PublicProfile;
  onViewProfile: (profileId: string) => void;
}

export const ProfileCard = ({ profile, onViewProfile }: ProfileCardProps) => {
  const getDisplayName = (profile: PublicProfile) => {
    if (profile.nickname) return profile.nickname;
    if (profile.surname) return `${profile.name} ${profile.surname}`;
    return profile.name;
  };

  const getLocationText = (profile: PublicProfile) => {
    return profile.country ? `📍 ${profile.country}` : '';
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{getDisplayName(profile)}</CardTitle>
            <div className="flex flex-col space-y-1 text-sm text-gray-500">
              <div className="flex items-center space-x-2">
                <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                  {profile.points} points
                </span>
              </div>
              {getLocationText(profile) && (
                <span className="text-xs">{getLocationText(profile)}</span>
              )}
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile.work_description && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <h4 className="text-sm font-medium text-blue-700 mb-1">Work</h4>
            <p className="text-xs text-blue-600">{profile.work_description}</p>
          </div>
        )}
        
        <div className="flex justify-between text-sm text-gray-500">
          <span>{profile.project_count} projects</span>
          <span>{profile.social_links_count} links</span>
        </div>
        
        {profile.ai_summary && (
          <div className="bg-gray-50 p-3 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-1">AI Summary</h4>
            <p className="text-xs text-gray-600">{profile.ai_summary}</p>
          </div>
        )}
        
        <Button 
          variant="outline" 
          className="w-full"
          onClick={() => onViewProfile(profile.id)}
        >
          <ExternalLink className="w-4 w-4 mr-2" />
          View Full Profile
        </Button>
      </CardContent>
    </Card>
  );
};

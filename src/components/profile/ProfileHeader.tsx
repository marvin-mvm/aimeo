
import { Card, CardHeader } from "@/components/ui/card";
import { User } from "lucide-react";
import { ResponsiveHeading } from "@/components/responsive/ResponsiveText";

interface ProfileData {
  id: string;
  name: string;
  surname?: string;
  points: number;
  country?: string;
  created_at: string;
}

interface ProfileHeaderProps {
  profile: ProfileData;
}

export const ProfileHeader = ({ profile }: ProfileHeaderProps) => {
  const getDisplayName = (profile: ProfileData) => {
    if (profile.surname) return `${profile.name} ${profile.surname}`;
    return profile.name;
  };

  const getLocationText = (profile: ProfileData) => {
    return profile.country ? `📍 ${profile.country}` : '';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <ResponsiveHeading level={1} className="text-2xl font-semibold">{getDisplayName(profile)}</ResponsiveHeading>
            <div className="flex items-center space-x-4 text-gray-500 mt-2">
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
                {profile.points} points
              </span>
              {getLocationText(profile) && (
                <span>{getLocationText(profile)}</span>
              )}
              <span className="text-sm">
                Joined {new Date(profile.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
};

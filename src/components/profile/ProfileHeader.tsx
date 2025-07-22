
import { Card, CardHeader } from "@/components/ui/card";
import { User, MapPin, Calendar } from "lucide-react";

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
    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border border-purple-100">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-100/20 to-blue-100/20" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-200/30 to-transparent rounded-full -translate-y-16 translate-x-16" />
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-200/30 to-transparent rounded-full translate-y-12 -translate-x-12" />
      
      <div className="relative p-8">
        <div className="flex flex-col md:flex-row md:items-center gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg">
                <User className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
          
          {/* Profile Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-3">
              {getDisplayName(profile)}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-gray-600">
              {profile.country && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium">{profile.country}</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span className="text-sm">
                  Joined {new Date(profile.created_at).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

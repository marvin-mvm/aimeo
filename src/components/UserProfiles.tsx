
import { useNavigate } from "react-router-dom";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { useProfiles } from "@/hooks/useProfiles";
import { ProfileCard } from "./profiles/ProfileCard";
import { LoadingProfileCards } from "./profiles/LoadingProfileCards";
import { EmptyProfilesState } from "./profiles/EmptyProfilesState";
import { CreateProfileCard } from "./profiles/CreateProfileCard";

interface UserProfilesProps {
  user: SupabaseUser | null;
  onGetStarted: () => void;
}

export const UserProfiles = ({ user, onGetStarted }: UserProfilesProps) => {
  const navigate = useNavigate();
  const { profiles, loading } = useProfiles();

  const handleViewProfile = (identifier: string) => {
    navigate(`/profile/${identifier}`);
  };

  const handleGetStartedClick = () => {
    if (user) {
      onGetStarted();
    } else {
      navigate("/auth");
    }
  };

  if (loading) {
    return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <LoadingProfileCards />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {profiles.map((profile) => (
        <ProfileCard 
          key={profile.id} 
          profile={profile} 
          onViewProfile={handleViewProfile}
        />
      ))}
      
      {profiles.length === 0 && (
        <EmptyProfilesState onGetStarted={handleGetStartedClick} />
      )}
      
      {profiles.length > 0 && profiles.length < 12 && (
        <CreateProfileCard onGetStarted={handleGetStartedClick} />
      )}
    </div>
  );
};

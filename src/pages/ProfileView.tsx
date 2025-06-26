
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileInfoSection } from "@/components/profile/ProfileInfoSection";
import { ProfileProjectsSection } from "@/components/profile/ProfileProjectsSection";
import { ProfileSocialLinksSection } from "@/components/profile/ProfileSocialLinksSection";
import { ProfileLoginPrompt } from "@/components/profile/ProfileLoginPrompt";
import { useProfileView } from "@/hooks/useProfileView";

const ProfileView = () => {
  const { profileId } = useParams<{ profileId: string }>();
  const navigate = useNavigate();
  const { profile, loading, user } = useProfileView(profileId);

  const handleBackClick = () => {
    // Navigate back to Browse tab instead of default search
    navigate("/?tab=profiles");
  };

  const handleLoginClick = () => {
    navigate("/auth");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-1/4"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-32 bg-gray-300 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">Profile not found</h3>
            <p className="text-sm text-gray-500 mb-4">The profile you're looking for doesn't exist.</p>
            <Button onClick={handleBackClick}>Go back to Browse</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={handleBackClick}
          className="mb-6 flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Browse
        </Button>

        <div className="space-y-6">
          {/* Header */}
          <ProfileHeader profile={profile} />

          {/* Work Description */}
          {profile.work_description && (
            <ProfileInfoSection title="Work" content={profile.work_description} />
          )}

          {/* Bio */}
          {profile.bio && (
            <ProfileInfoSection title="About" content={profile.bio} />
          )}

          {/* AI Persona */}
          {profile.ai_summary && (
            <ProfileInfoSection title="AI Persona" content={profile.ai_summary} highlight />
          )}

          {/* Login Prompt for Non-Logged In Users */}
          {!user && <ProfileLoginPrompt onLoginClick={handleLoginClick} />}

          {/* Projects - Only show to logged-in users */}
          {user && <ProfileProjectsSection projects={profile.projects} />}

          {/* Social Links - Only show to logged-in users */}
          {user && <ProfileSocialLinksSection socialLinks={profile.social_links} />}
        </div>
      </div>
    </div>
  );
};

export default ProfileView;

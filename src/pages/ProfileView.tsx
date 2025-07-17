
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileInfoSection } from "@/components/profile/ProfileInfoSection";
import { ProfileProjectsSection } from "@/components/profile/ProfileProjectsSection";
import { ProfileProductsSection } from "@/components/profile/ProfileProductsSection";

import { ProfileAsksSection } from "@/components/profile/ProfileAsksSection";
import { ProfileOffersSection } from "@/components/profile/ProfileOffersSection";
import { ProfileLoginPrompt } from "@/components/profile/ProfileLoginPrompt";
import { useProfileView } from "@/hooks/useProfileView";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ProfileShowcaseAimeoMarkdown } from "@/components/profile/showcase/ProfileShowcaseAimeoMarkdown";

const ProfileView = () => {
  const { id: profileId } = useParams<{ id: string }>();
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
      <ResponsiveLayout>
        <ResponsiveContainer className="py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-1/4"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-32 bg-gray-300 rounded"></div>
          </div>
        </ResponsiveContainer>
      </ResponsiveLayout>
    );
  }

  if (!profile) {
    return (
      <ResponsiveLayout>
        <ResponsiveContainer className="py-8">
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <ResponsiveHeading level={3} className="text-lg font-medium text-gray-600 mb-2">Profile not found</ResponsiveHeading>
            <ResponsiveParagraph size="sm" className="text-sm text-gray-500 mb-4">The profile you're looking for doesn't exist.</ResponsiveParagraph>
            <Button onClick={handleBackClick}>Go back to Browse</Button>
          </div>
        </ResponsiveContainer>
      </ResponsiveLayout>
    );
  }

  return (
    <ResponsiveLayout>
      <ResponsiveContainer className="py-8">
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

          {/* Aimeo Markdown - AI-Optimized Profile Summary */}
          <ProfileShowcaseAimeoMarkdown profileId={profile.id} />

          {/* AI Persona */}
          {profile.ai_summary && (
            <ProfileInfoSection title="AI Persona" content={profile.ai_summary} highlight />
          )}


          {/* Products & Services - Show to all users */}
          <ProfileProductsSection products={profile.products} />

          {/* Offers - Show to all users */}
          <ProfileOffersSection offers={profile.offers} />

          {/* Asks - Show to all users */}
          <ProfileAsksSection asks={profile.asks} />

          {/* Login Prompt for Non-Logged In Users */}
          {!user && <ProfileLoginPrompt onLoginClick={handleLoginClick} />}

          {/* Projects - Only show to logged-in users, moved after Products */}
          {user && <ProfileProjectsSection projects={profile.projects} />}
        </div>
      </ResponsiveContainer>
    </ResponsiveLayout>
  );
};

export default ProfileView;

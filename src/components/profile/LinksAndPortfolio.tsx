import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link2 } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { WorkPlatformLinks } from "./WorkPlatformLinks";
import { SocialLinks } from "./SocialLinks";

interface LinksAndPortfolioProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const LinksAndPortfolio = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId 
}: LinksAndPortfolioProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          Links & Portfolio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Professional Links Section */}
        <WorkPlatformLinks
          profile={profile}
          onUpdate={onUpdate}
          isProfileSaved={isProfileSaved}
          profileId={profileId}
          hideHeader={true}
        />
        
        {/* Social Links Section */}
        <SocialLinks
          profile={profile}
          onUpdate={onUpdate}
          isProfileSaved={isProfileSaved}
          profileId={profileId}
          hideHeader={true}
        />
      </CardContent>
    </Card>
  );
};
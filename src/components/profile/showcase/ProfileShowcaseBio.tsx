import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ProfileData } from "@/types/profile";

interface ProfileShowcaseBioProps {
  profile: ProfileData;
}

export const ProfileShowcaseBio = ({ profile }: ProfileShowcaseBioProps) => {
  if (!profile.workDescription) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-muted-foreground">Bio</h4>
      <ResponsiveParagraph className="text-sm text-foreground leading-relaxed">
        {profile.workDescription}
      </ResponsiveParagraph>
    </div>
  );
};

import { Card, CardContent } from "@/components/ui/card";
import { ProfileData } from "@/types/profile";
import { 
  ProfileShowcaseHeader,
  ProfileShowcaseAISummary,
  ProfileShowcaseStats,
  ProfileShowcaseCTA
} from "./showcase";

interface ProfileShowcaseCardProps {
  profile: ProfileData;
  points: number;
  mockStats: {
    totalProducts: number;
    totalOffers: number;
    totalAsks: number;
    totalProjects: number;
  };
  onGenerateAI?: () => void;
  generatingAI?: boolean;
  onUpdate?: (updates: Partial<ProfileData>) => void;
}

export const ProfileShowcaseCard = ({ 
  profile, 
  points, 
  mockStats,
  onGenerateAI,
  generatingAI,
  onUpdate
}: ProfileShowcaseCardProps) => {
  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-[hsl(var(--persona-background))] to-[hsl(var(--persona-primary))] border-4 border-[hsl(var(--persona-border))] shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-[1.02]">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--persona-primary))] via-transparent to-[hsl(var(--persona-primary-light))] opacity-30" />
      
      {/* White Content Container */}
      <div className="relative m-4 bg-[hsl(var(--persona-card))] rounded-2xl p-6 shadow-lg">
        <CardContent className="p-0 space-y-6">
          <ProfileShowcaseHeader profile={profile} points={points} onUpdate={onUpdate} />
          <ProfileShowcaseAISummary 
            profile={profile}
            onGenerateAI={onGenerateAI}
            generatingAI={generatingAI}
            hasAnalyzedLinks={profile.links?.some(link => link.scraped_at) || false}
            analyzedLinksCount={profile.links?.filter(link => link.scraped_at).length || 0}
          />
          <ProfileShowcaseStats mockStats={mockStats} />
          <ProfileShowcaseCTA profileId={(profile as any).id} />
        </CardContent>
      </div>
    </Card>
  );
};

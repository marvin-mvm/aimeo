
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useProfileData } from "@/hooks/useProfileData";
import { BasicInfo } from "@/components/profile/BasicInfo";
import { SocialLinks } from "@/components/profile/SocialLinks";
import { BusinessLinks } from "@/components/profile/BusinessLinks";
import { Projects } from "@/components/profile/Projects";
import { AISummary } from "@/components/profile/AISummary";
import { AlertCircle } from "lucide-react";

export const ProfileCreation = () => {
  const { 
    profile, 
    setProfile, 
    loading, 
    generatingAI,
    calculatePoints, 
    saveProfile,
    generateAISummary 
  } = useProfileData();

  const handleProfileUpdate = (updates: Partial<typeof profile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const isFormValid = profile.name && profile.bio && profile.workDescription;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <BasicInfo 
        profile={profile} 
        onUpdate={handleProfileUpdate} 
        points={calculatePoints()} 
      />
      
      <SocialLinks 
        profile={profile} 
        onUpdate={handleProfileUpdate} 
      />
      
      <BusinessLinks 
        profile={profile} 
        onUpdate={handleProfileUpdate} 
      />
      
      <Projects 
        profile={profile} 
        onUpdate={handleProfileUpdate} 
      />

      {/* Save Button with Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-800">
                Click 'Save Profile' first before generating your persona below. Add links and projects to get points. Points determine how AI ranks your persona with similar profiles.
              </p>
            </div>
            <Button
              onClick={saveProfile}
              size="lg"
              className="px-8"
              disabled={!isFormValid || loading}
            >
              {loading ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <AISummary
        profile={profile}
        onGenerateAI={generateAISummary}
        generatingAI={generatingAI}
      />
    </div>
  );
};

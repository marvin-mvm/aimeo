import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, RefreshCw } from "lucide-react";
import { ProfileData } from "@/types/profile";

interface AISummaryProps {
  profile: ProfileData;
  onGenerateAI: () => void;
  generatingAI: boolean;
}

export const AISummary = ({ profile, onGenerateAI, generatingAI }: AISummaryProps) => {
  const canGenerateAI = profile.name && profile.bio && profile.workDescription;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-600" />
          AI Persona
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {profile.aiSummary ? (
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-gray-700 leading-relaxed">{profile.aiSummary}</p>
          </div>
        ) : (
          <div className="text-center py-6">
            <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              Generate an AI-powered professional persona based on your profile information.
            </p>
          </div>
        )}
        
        <Button
          onClick={onGenerateAI}
          disabled={generatingAI || !canGenerateAI}
          className="w-full"
          variant={profile.aiSummary ? "outline" : "default"}
        >
          {generatingAI ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Generating Persona...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              {profile.aiSummary ? "Regenerate Persona" : "Generate Persona"}
            </>
          )}
        </Button>
        
        {!canGenerateAI && (
          <p className="text-sm text-gray-500 text-center">
            Complete your name, work description, and bio to generate an AI persona
          </p>
        )}
      </CardContent>
    </Card>
  );
};

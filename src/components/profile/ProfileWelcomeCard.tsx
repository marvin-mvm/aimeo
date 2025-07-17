import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

export const ProfileWelcomeCard = () => {
  return (
    <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Sparkles className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <ResponsiveHeading level={3} className="mb-2">
              Create Your AI-Powered Persona
            </ResponsiveHeading>
            <ResponsiveParagraph>
              Provide your basic information and links to your profiles, portfolios, or websites. 
              Our AI will analyze your content and create a professional persona that highlights your expertise and achievements.
            </ResponsiveParagraph>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
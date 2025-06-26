
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";

interface ProfileLoginPromptProps {
  onLoginClick: () => void;
}

export const ProfileLoginPrompt = ({ onLoginClick }: ProfileLoginPromptProps) => {
  return (
    <Card>
      <CardContent className="text-center py-8">
        <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 mb-4">
          Log in to see projects and social links
        </p>
        <Button onClick={onLoginClick}>
          Log in to view more
        </Button>
      </CardContent>
    </Card>
  );
};

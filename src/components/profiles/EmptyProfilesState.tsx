
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

interface EmptyProfilesStateProps {
  onGetStarted: () => void;
}

export const EmptyProfilesState = ({ onGetStarted }: EmptyProfilesStateProps) => {
  return (
    <>
      <div className="col-span-full text-center py-12">
        <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <ResponsiveHeading level={3} className="text-lg font-medium text-gray-600 mb-2">No featured profiles yet</ResponsiveHeading>
        <ResponsiveParagraph size="sm" className="text-sm text-gray-500">Profiles with points will appear here!</ResponsiveParagraph>
      </div>
      
      <Card className="border-dashed border-2 border-gray-300 hover:border-purple-400 transition-colors">
        <CardContent className="flex flex-col items-center justify-center h-full py-12 text-center">
          <User className="w-12 h-12 text-gray-400 mb-4" />
          <ResponsiveHeading level={3} className="text-lg font-medium text-gray-600 mb-2">Create Your Profile</ResponsiveHeading>
          <ResponsiveParagraph size="sm" className="text-sm text-gray-500 mb-4">Join our community of professionals and creators</ResponsiveParagraph>
          <Button variant="outline" onClick={onGetStarted}>Get Started</Button>
        </CardContent>
      </Card>
    </>
  );
};

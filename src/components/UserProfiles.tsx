
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, User } from "lucide-react";

interface ProfileCard {
  id: string;
  name: string;
  bio: string;
  points: number;
  avatar?: string;
  projects: number;
  socialLinks: number;
  aiSummary: string;
}

// Mock data - in real app, this would come from Supabase
const mockProfiles: ProfileCard[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    bio: 'Full-stack developer passionate about creating beautiful, functional web applications.',
    points: 180,
    projects: 12,
    socialLinks: 6,
    aiSummary: 'Experienced full-stack developer with expertise in React, Node.js, and modern web technologies. Active on GitHub and LinkedIn with multiple successful projects.'
  },
  {
    id: '2',
    name: 'Mike Chen',
    bio: 'UI/UX Designer helping brands create memorable digital experiences.',
    points: 140,
    projects: 8,
    socialLinks: 6,
    aiSummary: 'Creative UI/UX designer specializing in mobile apps and e-commerce platforms. Strong portfolio on Dribbble and Behance with client work spanning startups to Fortune 500 companies.'
  },
  {
    id: '3',
    name: 'Lisa Rodriguez',
    bio: 'Content creator and social media strategist building authentic brand connections.',
    points: 220,
    projects: 15,
    socialLinks: 7,
    aiSummary: 'Influential content creator with 50k+ followers across Instagram and TikTok. Specializes in lifestyle and fashion content with proven track record of brand partnerships.'
  }
];

export const UserProfiles = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {mockProfiles.map((profile) => (
        <Card key={profile.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">{profile.name}</CardTitle>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                    {profile.points} points
                  </span>
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600 text-sm">{profile.bio}</p>
            
            <div className="flex justify-between text-sm text-gray-500">
              <span>{profile.projects} projects</span>
              <span>{profile.socialLinks} links</span>
            </div>
            
            <div className="bg-gray-50 p-3 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-1">AI Summary</h4>
              <p className="text-xs text-gray-600">{profile.aiSummary}</p>
            </div>
            
            <Button variant="outline" className="w-full">
              <ExternalLink className="w-4 h-4 mr-2" />
              View Full Profile
            </Button>
          </CardContent>
        </Card>
      ))}
      
      {/* Add more profiles card */}
      <Card className="border-dashed border-2 border-gray-300 hover:border-purple-400 transition-colors">
        <CardContent className="flex flex-col items-center justify-center h-full py-12 text-center">
          <User className="w-12 h-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">Create Your Profile</h3>
          <p className="text-sm text-gray-500 mb-4">Join our community of professionals and creators</p>
          <Button variant="outline">Get Started</Button>
        </CardContent>
      </Card>
    </div>
  );
};

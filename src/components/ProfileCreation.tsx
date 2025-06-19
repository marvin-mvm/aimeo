
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Plus, X, ExternalLink } from "lucide-react";

interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
}

interface ProfileData {
  name: string;
  bio: string;
  socialLinks: SocialLink[];
  projects: Project[];
}

const SOCIAL_PLATFORMS = [
  'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 
  'Twitter/X', 'Shopify', 'Amazon', 'Shopee', 'Lazada', 'Airbnb'
];

export const ProfileCreation = () => {
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    bio: '',
    socialLinks: [],
    projects: []
  });

  const addSocialLink = () => {
    if (profile.socialLinks.length >= 10) return;
    
    const newLink: SocialLink = {
      id: Date.now().toString(),
      platform: '',
      url: ''
    };
    setProfile(prev => ({
      ...prev,
      socialLinks: [...prev.socialLinks, newLink]
    }));
  };

  const updateSocialLink = (id: string, field: keyof SocialLink, value: string) => {
    setProfile(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.map(link =>
        link.id === id ? { ...link, [field]: value } : link
      )
    }));
  };

  const removeSocialLink = (id: string) => {
    setProfile(prev => ({
      ...prev,
      socialLinks: prev.socialLinks.filter(link => link.id !== id)
    }));
  };

  const addProject = () => {
    if (profile.projects.length >= 50) return;
    
    const newProject: Project = {
      id: Date.now().toString(),
      title: '',
      description: ''
    };
    setProfile(prev => ({
      ...prev,
      projects: [...prev.projects, newProject]
    }));
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    setProfile(prev => ({
      ...prev,
      projects: prev.projects.map(project =>
        project.id === id ? { ...project, [field]: value } : project
      )
    }));
  };

  const removeProject = (id: string) => {
    setProfile(prev => ({
      ...prev,
      projects: prev.projects.filter(project => project.id !== id)
    }));
  };

  const calculatePoints = () => {
    return (profile.socialLinks.length * 10) + (profile.projects.length * 10);
  };

  const handleSaveProfile = () => {
    console.log('Saving profile:', profile);
    // Here we would save to Supabase and generate AI summary
    alert('Profile saved! (In production, this would save to Supabase and generate AI summary)');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Basic Information
            <span className="text-sm font-normal bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
              {calculatePoints()} points
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={profile.name}
              onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Enter your full name"
            />
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={profile.bio}
              onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
              placeholder="Tell us about yourself and your work..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Social & Business Links
            <span className="text-sm text-gray-500">
              {profile.socialLinks.length}/10 links
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.socialLinks.map((link) => (
            <div key={link.id} className="flex items-center space-x-2">
              <select
                value={link.platform}
                onChange={(e) => updateSocialLink(link.id, 'platform', e.target.value)}
                className="px-3 py-2 border rounded-md"
              >
                <option value="">Select Platform</option>
                {SOCIAL_PLATFORMS.map(platform => (
                  <option key={platform} value={platform}>{platform}</option>
                ))}
              </select>
              <Input
                value={link.url}
                onChange={(e) => updateSocialLink(link.id, 'url', e.target.value)}
                placeholder="https://..."
                className="flex-1"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => removeSocialLink(link.id)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
          
          {profile.socialLinks.length < 10 && (
            <Button
              variant="outline"
              onClick={addSocialLink}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Social/Business Link (10 points each)
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Projects */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Projects & Work
            <span className="text-sm text-gray-500">
              {profile.projects.length}/50 projects
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.projects.map((project) => (
            <div key={project.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Input
                  value={project.title}
                  onChange={(e) => updateProject(project.id, 'title', e.target.value)}
                  placeholder="Project title"
                  className="flex-1 mr-2"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => removeProject(project.id)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <Textarea
                value={project.description}
                onChange={(e) => updateProject(project.id, 'description', e.target.value)}
                placeholder="Describe your project, technologies used, impact, etc."
                rows={3}
              />
              <Input
                value={project.imageUrl || ''}
                onChange={(e) => updateProject(project.id, 'imageUrl', e.target.value)}
                placeholder="Image URL (optional)"
              />
            </div>
          ))}
          
          {profile.projects.length < 50 && (
            <Button
              variant="outline"
              onClick={addProject}
              className="w-full"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Project (10 points each)
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-center">
        <Button
          onClick={handleSaveProfile}
          size="lg"
          className="px-8"
          disabled={!profile.name || !profile.bio}
        >
          Save Profile & Generate AI Summary
        </Button>
      </div>
    </div>
  );
};

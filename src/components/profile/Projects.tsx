import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, X } from "lucide-react";
import { Project, ProfileData } from "@/types/profile";

interface ProjectsProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
}

export const Projects = ({ profile, onUpdate }: ProjectsProps) => {
  const addProject = () => {
    if (profile.projects.length >= 50) return;
    
    const newProject: Project = {
      id: Date.now().toString(),
      title: '',
      description: ''
    };
    onUpdate({
      projects: [...profile.projects, newProject]
    });
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    onUpdate({
      projects: profile.projects.map(project =>
        project.id === id ? { ...project, [field]: value } : project
      )
    });
  };

  const removeProject = (id: string) => {
    onUpdate({
      projects: profile.projects.filter(project => project.id !== id)
    });
  };

  return (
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
  );
};

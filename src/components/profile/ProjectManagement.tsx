import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState, useEffect, useRef } from "react";
import { ProfileData, Project } from "@/types/profile";
import { useProjectsDatabase } from "@/hooks/useProjectsDatabase";
import { useToast } from "@/hooks/use-toast";
import { ProjectManagementHeader } from "./project/ProjectManagementHeader";
import { ProjectCard } from "./project/ProjectCard";
import { AddProjectButton } from "./project/AddProjectButton";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProjectManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  showOptional?: boolean;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
  onBackToList?: () => void;
  editingMode?: boolean;
  setEditingMode?: (editing: boolean) => void;
  autoAddProject?: boolean;
  editingProjectId?: string;
}

export const ProjectManagement = ({
  profile,
  onUpdate,
  showOptional = false,
  isProfileSaved = false,
  profileId,
  hideHeader = false,
  onBackToList,
  editingMode = false,
  setEditingMode,
  autoAddProject = false,
  editingProjectId
}: ProjectManagementProps) => {
  const projects = profile.projects || [];
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingProject, setPendingProject] = useState<Project | null>(null);
  const originalProjectsRef = useRef<any[]>([]);
  const { saveProjectsToDatabase } = useProjectsDatabase();
  const { toast } = useToast();
  const { getProjectsRestriction } = useTierRestrictions(profile);

  // Initialize the original projects reference
  useEffect(() => {
    if (isProfileSaved && originalProjectsRef.current.length === 0 && projects.length > 0) {
      originalProjectsRef.current = JSON.parse(JSON.stringify(projects));
    }
  }, [isProfileSaved, projects]);

  // Auto-trigger add project when entering from "+Add Project" button
  useEffect(() => {
    const restriction = getProjectsRestriction();
    if (autoAddProject && !pendingProject && restriction.isAllowed) {
      console.log('Auto-triggering new project creation');
      const newProject: Project = {
        id: crypto.randomUUID(),
        title: '',
        description: '',
        url: ''
      };
      
      setPendingProject(newProject);
      setEditingMode?.(true);
    }
  }, [autoAddProject, pendingProject, projects.length, setEditingMode]);

  // Detect changes
  useEffect(() => {
    if (!isProfileSaved) {
      setHasChanges(false);
      return;
    }

    const hasChanged = JSON.stringify(projects) !== JSON.stringify(originalProjectsRef.current);
    setHasChanges(hasChanged);
  }, [projects, isProfileSaved]);

  const handleSave = async () => {
    if (!isProfileSaved || !profileId) {
      toast({
        title: "Please save your profile first",
        description: "You need to save your basic profile information before updating individual sections.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      await saveProjectsToDatabase(projects, profileId);
      
      // Update the reference
      originalProjectsRef.current = JSON.parse(JSON.stringify(projects));
      setHasChanges(false);
      
      toast({
        title: "Success!",
        description: "Projects saved successfully.",
      });
    } catch (error: any) {
      console.error('Error saving projects:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save projects. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addProject = () => {
    const restriction = getProjectsRestriction();
    if (!restriction.isAllowed) return;
    
    const newProject: Project = {
      id: crypto.randomUUID(),
      title: '',
      description: '',
      url: ''
    };
    
    setPendingProject(newProject);
    setEditingMode?.(true);
  };

  const savePendingProject = async () => {
    if (!pendingProject || !pendingProject.title.trim()) {
      cancelPendingProject();
      return;
    }
    
    const updatedProjects = [...projects, pendingProject];
    onUpdate({
      ...profile,
      projects: updatedProjects
    } as any);
    
    // Actually save to database
    if (isProfileSaved && profileId) {
      setSaving(true);
      try {
        await saveProjectsToDatabase(updatedProjects, profileId);
        toast({
          title: "Success!",
          description: "Project saved successfully.",
        });
      } catch (error: any) {
        console.error('Error saving project:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to save project. Please try again.",
          variant: "destructive"
        });
      } finally {
        setSaving(false);
      }
    }
    
    setPendingProject(null);
    setEditingMode?.(false);
    
    // Navigate back to project list after saving a new project
    onBackToList?.();
  };

  const cancelPendingProject = () => {
    setPendingProject(null);
    setEditingMode?.(false);
  };

  const updateProject = (id: string, field: keyof Project, value: string) => {
    // Apply character limits
    if (field === 'title' && value.length > 80) {
      value = value.substring(0, 80);
    }
    if (field === 'description' && value.length > 500) {
      value = value.substring(0, 500);
    }
    
    // Check if updating pending project
    if (pendingProject?.id === id) {
      setPendingProject({ ...pendingProject, [field]: value });
      return;
    }
    
    const updatedProjects = projects.map((project: Project) =>
      project.id === id ? { ...project, [field]: value } : project
    );
    
    onUpdate({
      ...profile,
      projects: updatedProjects
    } as any);
  };

  const removeProject = (id: string) => {
    // Check if removing pending project
    if (pendingProject?.id === id) {
      cancelPendingProject();
      return;
    }
    
    const updatedProjects = projects.filter((project: Project) => project.id !== id);
    onUpdate({
      ...profile,
      projects: updatedProjects
    } as any);
  };

  if (!showOptional && projects.length === 0) {
    return null;
  }

  return (
    <Card>
      {!hideHeader && (
        <ProjectManagementHeader
          hasChanges={hasChanges}
          isProfileSaved={isProfileSaved}
          saving={saving}
          onSave={handleSave}
          onBackToList={onBackToList}
        />
      )}
      <CardContent className="space-y-6">
        {/* Display existing projects - filter based on editing mode */}
        {!pendingProject && projects.filter((p: Project) => {
          // If editing a specific project, only show that one
          if (editingProjectId) {
            return p.id === editingProjectId && p.title.trim();
          }
          // Otherwise show all projects with titles
          return p.title.trim();
        }).map((project: Project, index: number) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            onUpdate={updateProject}
            onRemove={removeProject}
          />
        ))}

        {/* Display pending project if exists */}
        {pendingProject && (
          <div className="p-4 border-2 border-blue-200 rounded-lg space-y-4 bg-blue-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Project</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingProject}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingProject}
                  disabled={!pendingProject.title.trim()}
                >
                  Save Project
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`project-title-${pendingProject.id}`}>Title *</Label>
                <Input
                  id={`project-title-${pendingProject.id}`}
                  value={pendingProject.title}
                  onChange={(e) => updateProject(pendingProject.id, 'title', e.target.value)}
                  placeholder="e.g., E-commerce Website Redesign"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {pendingProject.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`project-description-${pendingProject.id}`}>Description</Label>
                <Textarea
                  id={`project-description-${pendingProject.id}`}
                  value={pendingProject.description || ''}
                  onChange={(e) => updateProject(pendingProject.id, 'description', e.target.value)}
                  placeholder="Brief description of your project..."
                  rows={3}
                />
                <div className="text-sm text-muted-foreground text-right">
                  {(pendingProject.description || '').length}/500
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`project-url-${pendingProject.id}`}>Project URL</Label>
                <Input
                  id={`project-url-${pendingProject.id}`}
                  value={pendingProject.url || ''}
                  onChange={(e) => updateProject(pendingProject.id, 'url', e.target.value)}
                  placeholder="https://example.com/project"
                />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getProjectsRestriction();
          if (!restriction.isAllowed && !pendingProject) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          return null; // Free users can't add projects
        })()}
      </CardContent>
    </Card>
  );
};
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FolderOpen, Plus, Edit, ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Project } from "@/types/profile";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProjectsTabbedProps {
  profile: ProfileData;
  onEditProjects: () => void;
  onEditProject?: (projectId: string) => void;
}

export const ProjectsTabbed = ({ profile, onEditProjects, onEditProject }: ProjectsTabbedProps) => {
  const projects = (profile as any).projects || [];
  const activeProjects = projects.filter((project: Project) => project.title.trim());
  const { getProjectsRestriction } = useTierRestrictions(profile);

  const renderProjectsList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Projects ({activeProjects.length})</h4>
      </div>
      
      {activeProjects.length > 0 ? (
        <div className="space-y-3">
          {activeProjects.map((project: Project) => (
            <div key={project.id} className="flex items-start gap-3 p-3 border rounded-lg">
              {project.image_url ? (
                <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  <img 
                    src={project.image_url} 
                    alt={project.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.parentElement!.innerHTML = '<div class="w-12 h-12 bg-purple-100 rounded-md flex items-center justify-center flex-shrink-0"><svg class="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 24 24"><path d="M3 7V17H21V7L12 12L3 7Z"/></svg></div>';
                    }}
                  />
                </div>
              ) : (
                <div className="w-12 h-12 bg-purple-100 rounded-md flex items-center justify-center flex-shrink-0">
                  <FolderOpen className="w-6 h-6 text-purple-600" />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-medium text-sm truncate">{project.title}</h5>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="secondary" className="text-xs bg-green-100 text-green-800">
                      Active
                    </Badge>
                    {onEditProject && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditProject(project.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
                
                {project.description && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{project.description}</p>
                )}
                
                {project.url && (
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="h-auto p-0 text-xs mt-1"
                    onClick={() => window.open(project.url, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Project
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6">
          <FolderOpen className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm mb-3">No projects yet</p>
        </div>
      )}
      
      <div className="pt-4">
        {(() => {
          const restriction = getProjectsRestriction();
          if (!restriction.isAllowed) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          return (
            <Button onClick={onEditProjects} variant="outline" size="sm" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Project
            </Button>
          );
        })()}
      </div>
    </div>
  );

  return (
    <Card>
      <CardContent className="p-6">
        {renderProjectsList()}
      </CardContent>
    </Card>
  );
};
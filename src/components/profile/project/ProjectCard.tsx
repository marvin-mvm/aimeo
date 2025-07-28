import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Trash2, ExternalLink } from "lucide-react";
import { Project } from "@/types/profile";
import { DeleteConfirmDialog } from "../DeleteConfirmDialog";
import { useState } from "react";

interface ProjectCardProps {
  project: Project;
  index: number;
  onUpdate: (id: string, field: keyof Project, value: string) => void;
  onRemove: (id: string) => void;
}

export const ProjectCard = ({
  project,
  index,
  onUpdate,
  onRemove
}: ProjectCardProps) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  return (
    <div className="p-4 border rounded-lg space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Project {index + 1}</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowDeleteDialog(true)}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor={`project-title-${project.id}`}>Title *</Label>
          <Input
            id={`project-title-${project.id}`}
            value={project.title}
            onChange={(e) => onUpdate(project.id, 'title', e.target.value)}
            placeholder="e.g., Personal Website"
          />
          <div className="text-sm text-muted-foreground text-right">
            {project.title.length}/80
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`project-url-${project.id}`}>Project URL</Label>
          <div className="relative">
            <Input
              id={`project-url-${project.id}`}
              value={project.url || ''}
              onChange={(e) => onUpdate(project.id, 'url', e.target.value)}
              placeholder="https://example.com/project"
              className="pr-10"
            />
            {project.url && (
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0 hover:text-indigo-700"
                onClick={() => window.open(project.url, '_blank')}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={`project-image-${project.id}`}>Image URL</Label>
        <Input
          id={`project-image-${project.id}`}
          value={project.image_url || ''}
          onChange={(e) => onUpdate(project.id, 'image_url', e.target.value)}
          placeholder="https://example.com/project-image.jpg"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`project-description-${project.id}`}>Description</Label>
        <Textarea
          id={`project-description-${project.id}`}
          value={project.description || ''}
          onChange={(e) => onUpdate(project.id, 'description', e.target.value)}
          placeholder="Brief description of your project..."
          rows={3}
        />
        <div className="text-sm text-muted-foreground text-right">
          {(project.description || '').length}/500
        </div>
      </div>

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={() => {
          onRemove(project.id);
          setShowDeleteDialog(false);
        }}
        itemType="Project"
        itemName={project.title}
      />
    </div>
  );
};
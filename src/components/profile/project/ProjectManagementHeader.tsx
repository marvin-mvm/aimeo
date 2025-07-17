import { CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FolderOpen, Save } from "lucide-react";

interface ProjectManagementHeaderProps {
  hasChanges: boolean;
  isProfileSaved: boolean;
  saving: boolean;
  onSave: () => void;
  onBackToList?: () => void;
}

export const ProjectManagementHeader = ({
  hasChanges,
  isProfileSaved,
  saving,
  onSave,
  onBackToList
}: ProjectManagementHeaderProps) => {
  return (
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <FolderOpen className="w-5 h-5" />
        My Projects
        <div className="ml-auto flex items-center gap-2">
          {onBackToList && (
            <Button
              variant="outline"
              onClick={onBackToList}
              size="sm"
            >
              Back to List
            </Button>
          )}
          {hasChanges && isProfileSaved && (
            <Button
              onClick={onSave}
              disabled={saving}
              size="sm"
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save"}
            </Button>
          )}
        </div>
      </CardTitle>
      <p className="text-sm text-gray-600">
        Showcase your personal or professional projects to highlight your skills and experience.
      </p>
    </CardHeader>
  );
};
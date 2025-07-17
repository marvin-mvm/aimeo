import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface AddProjectButtonProps {
  projectCount: number;
  onAdd: () => void;
}

export const AddProjectButton = ({ projectCount, onAdd }: AddProjectButtonProps) => {
  if (projectCount >= 5) {
    return (
      <p className="text-sm text-gray-500 text-center">
        Maximum of 5 projects allowed
      </p>
    );
  }

  return (
    <Button
      variant="outline"
      onClick={onAdd}
      className="w-full"
    >
      <Plus className="w-4 h-4 mr-2" />
      Add Project
    </Button>
  );
};
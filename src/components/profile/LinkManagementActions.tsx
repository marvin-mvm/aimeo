
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface LinkManagementActionsProps {
  canAddMore: boolean;
  onAddLink: () => void;
}

export const LinkManagementActions = ({ canAddMore, onAddLink }: LinkManagementActionsProps) => {
  if (canAddMore) {
    return (
      <Button
        variant="outline"
        onClick={onAddLink}
        className="w-full"
        type="button"
      >
        <Plus className="w-4 h-4 mr-2" />
        Add Professional Link
      </Button>
    );
  }

  return (
    <p className="text-sm text-gray-500 text-center">
      Maximum of 3 professional links reached
    </p>
  );
};

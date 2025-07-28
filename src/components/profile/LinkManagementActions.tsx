
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface LinkManagementActionsProps {
  canAddMore: boolean;
  onAddLink: () => void;
  maxLinks?: number;
  currentCount?: number;
}

export const LinkManagementActions = ({ canAddMore, onAddLink, maxLinks, currentCount }: LinkManagementActionsProps) => {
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

  const limitText = maxLinks !== undefined && currentCount !== undefined 
    ? `Maximum of ${maxLinks} professional links reached`
    : 'Maximum professional links reached';

  return (
    <p className="text-sm text-gray-500 text-center">
      {limitText}
    </p>
  );
};

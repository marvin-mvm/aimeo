import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { WorkPlatformLink } from "@/types/profile";

interface WorkPlatformLinkItemProps {
  link: WorkPlatformLink;
  onUpdate: (field: keyof WorkPlatformLink, value: string) => void;
  onRemove: () => void;
  platforms: string[];
}

export const WorkPlatformLinkItem = ({ 
  link, 
  onUpdate, 
  onRemove, 
  platforms 
}: WorkPlatformLinkItemProps) => {
  return (
    <div className="flex items-center space-x-2">
      <select
        value={link.platform}
        onChange={(e) => onUpdate('platform', e.target.value)}
        className="px-3 py-2 border rounded-md min-w-[120px]"
      >
        <option value="">Select Platform</option>
        {platforms.map(platform => (
          <option key={platform} value={platform}>{platform}</option>
        ))}
      </select>
      <Input
        value={link.url}
        onChange={(e) => onUpdate('url', e.target.value)}
        placeholder="https://platform.com/yourprofile"
        className="flex-1"
      />
      <Button
        variant="outline"
        size="icon"
        onClick={onRemove}
      >
        <X className="w-4 h-4" />
      </Button>
    </div>
  );
};
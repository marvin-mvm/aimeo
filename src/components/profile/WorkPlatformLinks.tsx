import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Save } from "lucide-react";
import { WorkPlatformLink, ProfileData } from "@/types/profile";
import { WorkPlatformLinkItem } from "./WorkPlatformLinkItem";
import { useWorkPlatformLinksDatabase } from "@/hooks/useWorkPlatformLinksDatabase";
import { useToast } from "@/hooks/use-toast";

const WORK_PLATFORMS = [
  'Upwork', 'Fiverr', 'Amazon', 'Etsy', 'Ebay', 'Alibaba', 'Shopee', 'Lazada', 'Temu', 'Wish', 'Tiktok Shop'
];

interface WorkPlatformLinksProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
}

export const WorkPlatformLinks = ({ profile, onUpdate, isProfileSaved, profileId, hideHeader = false }: WorkPlatformLinksProps) => {
  const [saving, setSaving] = useState(false);
  const { saveWorkPlatformLinksToDatabase } = useWorkPlatformLinksDatabase();
  const { toast } = useToast();
  const workPlatformLinks = profile.workPlatformLinks || [];

  const updateWorkPlatformLink = (id: string, field: keyof WorkPlatformLink, value: string) => {
    const updatedLinks = workPlatformLinks.map(link => {
      if (link.id === id) {
        return { ...link, [field]: value };
      }
      return link;
    });
    
    onUpdate({
      workPlatformLinks: updatedLinks
    });
  };

  const addWorkPlatformLink = () => {
    if (workPlatformLinks.length >= 6) {
      return;
    }
    
    const newLink: WorkPlatformLink = {
      id: crypto.randomUUID(),
      platform: '',
      url: '',
      title: ''
    };
    
    const updatedLinks = [...workPlatformLinks, newLink];
    
    onUpdate({
      workPlatformLinks: updatedLinks
    });
  };

  const removeWorkPlatformLink = (id: string) => {
    onUpdate({
      workPlatformLinks: workPlatformLinks.filter(link => link.id !== id)
    });
  };

  const canAddMore = workPlatformLinks.length < 6;

  const handleSave = async () => {
    if (!isProfileSaved || !profileId) {
      toast({
        title: "Error",
        description: "Please save your basic profile information first.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      await saveWorkPlatformLinksToDatabase(workPlatformLinks, profileId);
      toast({
        title: "Success",
        description: "Professional links saved successfully!",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save professional links.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  // Filter out links with empty URLs or platforms for validation display
  const validLinks = workPlatformLinks.filter(link => 
    link.url.trim() !== '' && link.platform.trim() !== ''
  );
  const hasChangesToSave = validLinks.length > 0;

  return (
    <Card>
      {!hideHeader && (
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Professional Links
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">
                {validLinks.length}/6 valid links
              </span>
              {isProfileSaved && hasChangesToSave && (
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  size="sm"
                  variant="default"
                >
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-4">
          {workPlatformLinks.map((link) => (
            <WorkPlatformLinkItem
              key={link.id}
              link={link}
              onUpdate={(field, value) => updateWorkPlatformLink(link.id, field, value)}
              onRemove={() => removeWorkPlatformLink(link.id)}
              platforms={WORK_PLATFORMS}
            />
          ))}
          
          {canAddMore && (
            <Button
              variant="outline"
              onClick={addWorkPlatformLink}
              className="w-full"
              type="button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Professional Link
            </Button>
          )}
          
          {!canAddMore && (
            <p className="text-sm text-gray-500 text-center">
              Maximum of 6 professional links reached
            </p>
          )}

          {!isProfileSaved && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                Save your basic profile information first to enable saving professional links.
              </p>
            </div>
          )}

          {workPlatformLinks.some(link => 
            (link.url.trim() === '' && link.platform !== '') || 
            (link.platform.trim() === '' && link.url !== '')
          ) && (
            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
              <p className="text-sm text-indigo-800">
                Links with empty URLs or platforms will not be saved. Please fill in both fields or remove the link.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
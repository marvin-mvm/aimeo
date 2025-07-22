
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileData } from "@/types/profile";
import { LinkItem } from "./LinkItem";
import { LinkManagementHeader } from "./LinkManagementHeader";
import { LinkManagementActions } from "./LinkManagementActions";
import { useLinkManagementLogic } from "@/hooks/useLinkManagementLogic";

interface LinkManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const LinkManagement = ({ profile, onUpdate, isProfileSaved = false, profileId }: LinkManagementProps) => {
  const { links, addLink, updateLink, removeLink, handleCheckLink, isAnalyzing } = useLinkManagementLogic({
    profile,
    onUpdate,
    profileId
  });

  const canAddMore = links.length < 3;

  const onCheckLink = async (linkId: string) => {
    await handleCheckLink(linkId);
  };

  const onAddLink = async () => {
    await addLink();
  };

  const onRemoveLink = async (linkId: string) => {
    await removeLink(linkId);
  };

  const onUpdateLink = async (id: string, field: keyof import("@/types/link").Link, value: string) => {
    await updateLink(id, field, value);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <LinkManagementHeader links={links} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Add links to your professional profiles from platforms like Upwork, Fiverr, Amazon, etc. 
          Click "Analyze Link" to analyze the content for your AI persona.
        </p>
        
        {links.map((link, index) => (
          <LinkItem
            key={link.id}
            link={link}
            index={index}
            onUpdate={onUpdateLink}
            onRemove={onRemoveLink}
            onCheck={onCheckLink}
            isLoading={isAnalyzing(link.id)}
          />
        ))}
        
        <LinkManagementActions 
          canAddMore={canAddMore}
          onAddLink={onAddLink}
        />
      </CardContent>
    </Card>
  );
};

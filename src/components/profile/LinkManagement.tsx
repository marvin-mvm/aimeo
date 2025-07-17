
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileData } from "@/types/profile";
import { LinkItem } from "./LinkItem";
import { LinkManagementHeader } from "./LinkManagementHeader";
import { LinkManagementActions } from "./LinkManagementActions";
import { useLinkManagementLogic } from "@/hooks/useLinkManagementLogic";
import { useLinkOperations } from "@/hooks/useLinkOperations";

interface LinkManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const LinkManagement = ({ profile, onUpdate, isProfileSaved = false, profileId }: LinkManagementProps) => {
  const { loadingLinks, checkLink } = useLinkOperations();
  const { links, addLink, updateLink, removeLink, handleCheckLink } = useLinkManagementLogic({
    profile,
    onUpdate,
    profileId
  });

  const canAddMore = links.length < 3;

  const onCheckLink = async (linkId: string) => {
    await handleCheckLink(linkId, checkLink);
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
            onUpdate={updateLink}
            onRemove={removeLink}
            onCheck={onCheckLink}
            isLoading={loadingLinks.has(link.id)}
          />
        ))}
        
        <LinkManagementActions 
          canAddMore={canAddMore}
          onAddLink={addLink}
        />
      </CardContent>
    </Card>
  );
};


import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileData } from "@/types/profile";
import { LinkItem } from "./LinkItem";
import { LinkManagementHeader } from "./LinkManagementHeader";
import { LinkManagementActions } from "./LinkManagementActions";
import { useLinkManagementLogic } from "@/hooks/useLinkManagementLogic";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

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
  const { getLinksRestriction, isFreeUser } = useTierRestrictions(profile);
  const linksRestriction = getLinksRestriction();

  // For free users, always ensure there's exactly one link slot
  const currentLink = links[0] || null;

  const onCheckLink = async (linkId: string) => {
    await handleCheckLink(linkId);
  };

  const onUpdateLink = async (id: string, field: keyof import("@/types/link").Link, value: string) => {
    await updateLink(id, field, value);
  };

  const onAddLink = async () => {
    if (linksRestriction.isAllowed) {
      await addLink();
    }
  };

  // For free users, ensure there's always one link slot available
  const ensureLinkSlot = async () => {
    if (!currentLink) {
      await addLink();
    }
  };

  // Initialize link slot for free users
  React.useEffect(() => {
    if (isFreeUser && !currentLink) {
      ensureLinkSlot();
    }
  }, [isFreeUser, currentLink]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <LinkManagementHeader 
            links={links} 
            maxLinks={linksRestriction.remainingCount + links.length}
          />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Your Shopify, WooCommerce, Bio Site, Company Profile Site, or any website with your domain. 
          Not applicable for links from platform like Amazon, Shopee, Upwork, etc.
        </p>
        
        {isFreeUser ? (
          // Free users get a single link interface
          currentLink ? (
            <LinkItem
              key={currentLink.id}
              link={currentLink}
              index={0}
              onUpdate={onUpdateLink}
              onRemove={() => {}} // Free users can't remove their single link
              onCheck={onCheckLink}
              isLoading={isAnalyzing(currentLink.id)}
              profile={profile}
            />
          ) : (
            <div className="text-sm text-gray-500">Loading link interface...</div>
          )
        ) : (
          // Paid users get the full multiple links interface
          <>
            {links.map((link, index) => (
              <LinkItem
                key={link.id}
                link={link}
                index={index}
                onUpdate={onUpdateLink}
                onRemove={async (linkId: string) => await removeLink(linkId)}
                onCheck={onCheckLink}
                isLoading={isAnalyzing(link.id)}
                profile={profile}
              />
            ))}
            
            <LinkManagementActions 
              canAddMore={linksRestriction.isAllowed}
              onAddLink={onAddLink}
              maxLinks={linksRestriction.remainingCount + links.length}
              currentCount={links.length}
            />
          </>
        )}
      </CardContent>
    </Card>
  );
};

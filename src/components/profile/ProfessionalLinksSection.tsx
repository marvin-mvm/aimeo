import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Plus, CheckCircle, Clock, XCircle } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { ProfessionalLinkCard } from "./ProfessionalLinkCard";
import { ProfessionalLinksModal } from "./ProfessionalLinksModal";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";

interface ProfessionalLinksSectionProps {
  profile: ProfileData;
  links: any[];
  onAddLink: () => Promise<string>;
  onUpdateLink: (id: string, field: keyof import("@/types/link").Link, value: string) => void;
  onDeleteLink: (id: string) => void;
  onAnalyzeLink: (id: string) => void;
  onSaveLinks?: () => Promise<boolean>;
  isAnalyzing: (id: string) => boolean;
}

export const ProfessionalLinksSection = ({
  profile,
  links,
  onAddLink,
  onUpdateLink,
  onDeleteLink,
  onAnalyzeLink,
  onSaveLinks,
  isAnalyzing
}: ProfessionalLinksSectionProps) => {
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  
  const { getLinksRestriction, isFreeUser, isPaidUser } = useTierRestrictions(profile);
  const linksRestriction = getLinksRestriction();

  // Get link stats for display
  const getLinkStats = () => {
    const analyzedCount = links.filter((link: any) => 
      link.scraping_status === 'completed'
    ).length;
    const processingCount = links.filter((link: any) => 
      link.scraping_status === 'processing'
    ).length;
    const failedCount = links.filter((link: any) => 
      link.scraping_status === 'failed'
    ).length;
    
    return { analyzedCount, processingCount, failedCount };
  };

  const handleAddClick = async () => {
    console.log('ProfessionalLinksSection: handleAddClick called');
    console.log('ProfessionalLinksSection: linksRestriction.isAllowed:', linksRestriction.isAllowed);
    console.log('ProfessionalLinksSection: Current links count:', links.length);
    
    if (linksRestriction.isAllowed) {
      console.log('ProfessionalLinksSection: Permission granted, calling onAddLink...');
      try {
        const newLinkId = await onAddLink();
        console.log('ProfessionalLinksSection: onAddLink returned:', newLinkId);
        
        if (newLinkId && typeof newLinkId === 'string') {
          console.log('ProfessionalLinksSection: Setting selectedLinkId to:', newLinkId);
          setSelectedLinkId(newLinkId);
          console.log('ProfessionalLinksSection: Modal should open with new link');
        } else {
          console.error('ProfessionalLinksSection: Invalid newLinkId returned:', newLinkId);
        }
      } catch (error) {
        console.error('ProfessionalLinksSection: Error creating link:', error);
      }
    } else {
      console.log('ProfessionalLinksSection: Permission denied, showing upgrade prompt');
      setShowUpgradePrompt(true);
    }
  };

  const handleEditLink = (linkId: string) => {
    setSelectedLinkId(linkId);
  };

  const handleCloseModal = () => {
    console.log('ProfessionalLinksSection: Closing modal, clearing selectedLinkId');
    setSelectedLinkId(null);
  };

  const handleDeleteWithStateUpdate = async (linkId: string) => {
    console.log('ProfessionalLinksSection: handleDeleteWithStateUpdate called for:', linkId);
    await onDeleteLink(linkId);
    // Close modal after successful deletion
    setSelectedLinkId(null);
    console.log('ProfessionalLinksSection: Modal closed after deletion');
  };

  const selectedLink = links.find(link => link.id === selectedLinkId) || null;
  
  console.log('ProfessionalLinksSection: selectedLinkId:', selectedLinkId);
  console.log('ProfessionalLinksSection: selectedLink:', selectedLink ? { id: selectedLink.id, url: selectedLink.url, title: selectedLink.title } : null);
  console.log('ProfessionalLinksSection: modal isOpen:', !!selectedLinkId);

  // For free users, show max 1 slot. For paid users, show their limit
  const maxSlots = isFreeUser ? 1 : (linksRestriction.remainingCount || 0) + links.length;
  const emptySlots = Math.max(0, maxSlots - links.length);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Professional Links</h3>
          <p className="text-xs text-muted-foreground">
            Your Shopify, WooCommerce, Bio Site, Company Profile Site, or any website with your domain
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {/* Existing Links */}
        {links.map((link, index) => (
          <ProfessionalLinkCard
            key={link.id}
            link={link}
            onEdit={() => handleEditLink(link.id)}
          />
        ))}

        {/* Empty Slots for Free Users or Add Button for Paid Users */}
        {Array.from({ length: emptySlots }, (_, index) => (
          <div key={`empty-${index}`} className="space-y-2">
            <Button
              variant="outline"
              onClick={handleAddClick}
              className="w-full h-16 border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 hover:bg-primary/5 transition-all duration-200"
            >
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <span>Add Professional Link</span>
              </div>
            </Button>
            {isFreeUser && index === 0 && (
              <p className="text-xs text-muted-foreground text-center">
                Free users get 1 professional link. Upgrade for more.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Modal for Link Management */}
      <ProfessionalLinksModal
        isOpen={!!selectedLinkId}
        onClose={handleCloseModal}
        link={selectedLink}
        onUpdateLink={onUpdateLink}
        onDeleteLink={handleDeleteWithStateUpdate}
        onAnalyzeLink={onAnalyzeLink}
        onSaveLinks={onSaveLinks}
        isAnalyzing={selectedLink ? isAnalyzing(selectedLink.id) : false}
        profile={profile}
      />

      {/* Upgrade Prompt */}
      {showUpgradePrompt && (
        <div className="mt-4">
          <UpgradePrompt
            reason={linksRestriction.upgradeReason}
            className="mt-4"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowUpgradePrompt(false)}
            className="mt-2 w-full"
          >
            Close
          </Button>
        </div>
      )}
    </div>
  );
};

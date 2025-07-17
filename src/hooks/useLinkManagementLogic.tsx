
import { ProfileData } from "@/types/profile";
import { Link } from "@/types/link";
import { useLinkDatabaseOperations } from "./useLinkDatabaseOperations";
import { useCallback, useMemo } from "react";

interface LinkManagementLogicProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  profileId?: string;
}

export const useLinkManagementLogic = ({ profile, onUpdate, profileId }: LinkManagementLogicProps) => {
  const { handleCheckLink: handleCheckLinkDb } = useLinkDatabaseOperations();
  const links = (profile as any).links || [];

  // Fix memoization to properly track changes including deletions
  const memoizedLinks = useMemo(() => {
    console.log('useLinkManagementLogic: Memoizing links', links.length, 'links');
    return links;
  }, [links.length, JSON.stringify(links.map(l => ({ id: l.id, url: l.url, scraping_status: l.scraping_status })))]);

  const addLink = () => {
    console.log('Adding new link, current count:', links.length);
    if (links.length >= 3) {
      console.log('Cannot add more links, limit reached');
      return;
    }
    
    const newLink: Link = {
      id: crypto.randomUUID(),
      url: '',
      title: '',
      description: 'Personal portfolio website',
      scraping_status: 'pending'
    };
    
    console.log('Creating new link:', newLink);
    const updatedLinks = [...links, newLink];
    console.log('Updated links array:', updatedLinks);
    
    onUpdate({
      ...profile,
      links: updatedLinks
    } as any);
  };

  const updateLink = (id: string, field: keyof Link, value: string) => {
    console.log('Updating link:', { id, field, value });
    const updatedLinks = links.map((link: Link) =>
      link.id === id ? { ...link, [field]: value } : link
    );
    
    console.log('Updated links after field update:', updatedLinks);
    onUpdate({
      ...profile,
      links: updatedLinks
    } as any);
  };

  const removeLink = (id: string) => {
    console.log('=== LINK DELETION FLOW START ===');
    console.log('Removing link with ID:', id);
    console.log('Current links before removal:', links.map(l => ({ id: l.id, url: l.url })));
    
    const linkToRemove = links.find((link: Link) => link.id === id);
    console.log('Link to remove:', linkToRemove);
    
    const updatedLinks = links.filter((link: Link) => link.id !== id);
    console.log('Links after removal:', updatedLinks.map(l => ({ id: l.id, url: l.url })));
    console.log('Removed', links.length - updatedLinks.length, 'link(s)');
    
    // Update the profile immediately with forced re-render
    const updatedProfile = {
      ...profile,
      links: updatedLinks
    };
    
    console.log('Updating profile with removed link - new link count:', updatedLinks.length);
    console.log('=== CALLING onUpdate WITH DELETED LINKS ===');
    onUpdate(updatedProfile as any);
    console.log('=== LINK DELETION FLOW END ===');
  };

  const handleCheckLink = useCallback(async (linkId: string, checkLink: (linkId: string, links: Link[], onUpdate: (updatedLinks: Link[]) => void) => Promise<void>) => {
    console.log('handleCheckLink called for linkId:', linkId);
    
    // Create a simple save callback if profileId is provided
    const saveCallback = profileId ? async () => {
      // This is a placeholder - the actual saving will be handled by the link analysis
      return true;
    } : undefined;
    
    await handleCheckLinkDb(linkId, checkLink, memoizedLinks, profile, onUpdate, saveCallback);
  }, [handleCheckLinkDb, memoizedLinks, profile.name, profileId]);

  return {
    links: memoizedLinks,
    addLink,
    updateLink,
    removeLink,
    handleCheckLink
  };
};

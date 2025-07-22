
import { ProfileData } from "@/types/profile";
import { Link } from "@/types/link";
import { useCallback, useMemo } from "react";
import { useSimpleLinkAnalysis } from "./useSimpleLinkAnalysis";
import { useLinksDatabase } from "./useLinksDatabase";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface LinkManagementLogicProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  profileId?: string;
}

export const useLinkManagementLogic = ({ profile, onUpdate, profileId }: LinkManagementLogicProps) => {
  const links = (profile as any).links || [];
  const { saveLinksToDatabase } = useLinksDatabase();
  const { toast } = useToast();

  const memoizedLinks = useMemo(() => {
    console.log('useLinkManagementLogic: Memoizing links', links.length, 'links');
    return links;
  }, [links.length, JSON.stringify(links.map(l => ({ id: l.id, url: l.url, scraping_status: l.scraping_status })))]);

  const addLink = async () => {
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

    // Auto-save the new link to the database if profileId exists  
    if (profileId) {
      try {
        console.log('Auto-saving links after addition to database...');
        await saveLinksToDatabase(updatedLinks, profileId);
        console.log('Links successfully saved to database after addition');
        toast({
          title: "Link added",
          description: "New link added and changes saved.",
        });
      } catch (error) {
        console.error('Error saving links after addition:', error);
        toast({
          title: "Error", 
          description: "Link added but failed to save changes. Please refresh and try again.",
          variant: "destructive"
        });
      }
    }
  };

  const updateLink = async (id: string, field: keyof Link, value: string) => {
    console.log('Updating link:', { id, field, value });
    const updatedLinks = links.map((link: Link) =>
      link.id === id ? { ...link, [field]: value } : link
    );
    
    console.log('Updated links after field update:', updatedLinks);
    onUpdate({
      ...profile,
      links: updatedLinks
    } as any);

    // Auto-save the changes to the database if profileId exists and the link has a URL
    const updatedLink = updatedLinks.find(link => link.id === id);
    if (profileId && updatedLink?.url) {
      try {
        console.log('Auto-saving links after field update to database...');
        await saveLinksToDatabase(updatedLinks, profileId);
        console.log('Links successfully saved to database after field update');
      } catch (error) {
        console.error('Error saving links after field update:', error);
        // Don't show toast for field updates as it would be too noisy
      }
    }
  };

  const removeLink = async (id: string) => {
    console.log('=== LINK DELETION FLOW START ===');
    console.log('Removing link with ID:', id);
    console.log('Current links before removal:', links.map(l => ({ id: l.id, url: l.url })));
    
    const linkToRemove = links.find((link: Link) => link.id === id);
    console.log('Link to remove:', linkToRemove);
    
    const updatedLinks = links.filter((link: Link) => link.id !== id);
    console.log('Links after removal:', updatedLinks.map(l => ({ id: l.id, url: l.url })));
    console.log('Removed', links.length - updatedLinks.length, 'link(s)');
    
    const updatedProfile = {
      ...profile,
      links: updatedLinks
    };
    
    console.log('Updating profile with removed link - new link count:', updatedLinks.length);
    console.log('=== CALLING onUpdate WITH DELETED LINKS ===');
    onUpdate(updatedProfile as any);
    
    // Auto-save the changes to the database if profileId exists
    if (profileId) {
      try {
        console.log('Auto-saving links after deletion to database...');
        await saveLinksToDatabase(updatedLinks, profileId);
        console.log('Links successfully saved to database after deletion');
        toast({
          title: "Link removed",
          description: "The link has been removed and changes saved.",
        });
      } catch (error) {
        console.error('Error saving links after deletion:', error);
        toast({
          title: "Error",
          description: "Link removed but failed to save changes. Please refresh and try again.",
          variant: "destructive"
        });
      }
    }
    console.log('=== LINK DELETION FLOW END ===');
  };

  const handleLinkUpdate = useCallback((updatedLink: Link) => {
    const updatedLinks = links.map((link: Link) =>
      link.id === updatedLink.id ? updatedLink : link
    );
    
    onUpdate({
      ...profile,
      links: updatedLinks
    } as any);
  }, [links, profile, onUpdate]);

  const { analyzeLink, isAnalyzing } = useSimpleLinkAnalysis({
    onLinkUpdate: handleLinkUpdate
  });

  const handleCheckLink = useCallback(async (linkId: string) => {
    console.log('handleCheckLink called for linkId:', linkId);
    
    const linkToAnalyze = links.find((link: Link) => link.id === linkId);
    if (!linkToAnalyze) {
      console.error('Link not found with ID:', linkId);
      return;
    }

    await analyzeLink(linkToAnalyze);
  }, [links, analyzeLink]);

  return {
    links: memoizedLinks,
    addLink,
    updateLink,
    removeLink,
    handleCheckLink,
    isAnalyzing
  };
};

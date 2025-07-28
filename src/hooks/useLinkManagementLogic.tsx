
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
    console.log('useLinkManagementLogic: Memoizing links - Count:', links.length);
    console.log('useLinkManagementLogic: Links data:', links.map(l => ({ 
      id: l.id, 
      url: l.url?.substring(0, 50) + '...', 
      status: l.scraping_status 
    })));
    console.log('useLinkManagementLogic: ProfileId available:', !!profileId);
    return links;
  }, [links, profileId]);

  // Function to refresh links from database
  const refreshLinksFromDatabase = useCallback(async () => {
    if (!profileId) return;
    
    try {
      const { data: freshLinks } = await supabase
        .from('links')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });

      if (freshLinks) {
        const formattedLinks = freshLinks.map(link => ({
          id: link.id,
          url: link.url,
          title: link.title || '',
          description: link.description || '',
          scraped_content: link.scraped_content,
          content_analysis: link.content_analysis,
          content_summary: link.content_summary,
          scraping_status: link.scraping_status || 'pending',
          scraped_at: link.scraped_at
        }));

        console.log('Refreshed links from database:', formattedLinks);
        onUpdate({
          ...profile,
          links: formattedLinks
        } as any);
      }
    } catch (error) {
      console.error('Error refreshing links from database:', error);
    }
  }, [profileId, profile, onUpdate]);

  const addLink = async (): Promise<string> => {
    console.log('useLinkManagementLogic: addLink called - current links:', links.length);
    
    if (!profileId) {
      console.error('useLinkManagementLogic: No profileId available for saving');
      throw new Error('Profile ID required to save links');
    }
    
    try {
      // Create the link directly in the database first
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const { data: savedLink, error } = await supabase
        .from('links')
        .insert({
          profile_id: profileId,
          url: '',
          title: '',
          description: 'Personal portfolio website',
          scraping_status: 'pending'
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving new link to database:', error);
        throw error;
      }

      console.log('useLinkManagementLogic: Link saved to database:', savedLink);

      // Create the local link object
      const newLink: Link = {
        id: savedLink.id,
        url: savedLink.url || '',
        title: savedLink.title || '',
        description: savedLink.description || 'Personal portfolio website',
        scraping_status: (savedLink.scraping_status as 'pending' | 'processing' | 'completed' | 'failed') || 'pending',
        scraped_content: savedLink.scraped_content,
        content_analysis: savedLink.content_analysis,
        content_summary: savedLink.content_summary,
        scraped_at: savedLink.scraped_at
      };
      
      // Update local state with the new link
      const updatedLinks = [...links, newLink];
      const updatedProfile = {
        ...profile,
        links: updatedLinks
      } as any;
      
      console.log('useLinkManagementLogic: Updating local state with new link:', newLink.id);
      onUpdate(updatedProfile);
      
      return newLink.id;
    } catch (error) {
      console.error('useLinkManagementLogic: Error creating link:', error);
      toast({
        title: "Error",
        description: "Failed to create new link. Please try again.",
        variant: "destructive"
      });
      throw error;
    }
  };

  const updateLink = async (id: string, field: keyof Link, value: string) => {
    console.log('useLinkManagementLogic: updateLink called:', { id, field, value });
    
    // Get the current links from profile to ensure we have the latest state
    const currentLinks = (profile as any).links || [];
    console.log('useLinkManagementLogic: Current links before update:', currentLinks.length);
    
    // Find the link being updated
    const linkToUpdate = currentLinks.find((link: Link) => link.id === id);
    if (!linkToUpdate) {
      console.error('useLinkManagementLogic: Link not found with ID:', id);
      return;
    }
    
    console.log('useLinkManagementLogic: Updating link field:', field, 'from', linkToUpdate[field], 'to', value);
    
    const updatedLinks = currentLinks.map((link: Link) =>
      link.id === id ? { ...link, [field]: value } : link
    );
    
    console.log('useLinkManagementLogic: Links updated, calling onUpdate...');
    const updatedProfile = {
      ...profile,
      links: updatedLinks
    } as any;
    
    onUpdate(updatedProfile);

    // Save to database immediately but don't block UI
    if (profileId) {
      try {
        await supabase
          .from('links')
          .update({ [field]: value })
          .eq('id', id)
          .eq('profile_id', profileId);
        console.log('useLinkManagementLogic: Field updated in database:', field);
      } catch (error) {
        console.error('useLinkManagementLogic: Error updating database:', error);
      }
    }
  };

  const saveLinksManually = async () => {
    if (profileId && links.length > 0) {
      try {
        console.log('useLinkManagementLogic: Manual save triggered...');
        await saveLinksToDatabase(links, profileId);
        console.log('useLinkManagementLogic: Manual save successful');
        
        toast({
          title: "Links saved",
          description: "Professional links have been saved successfully.",
        });
        return true;
      } catch (error) {
        console.error('useLinkManagementLogic: Error in manual save:', error);
        toast({
          title: "Error",
          description: "Failed to save links. Please try again.",
          variant: "destructive"
        });
        return false;
      }
    }
    return true;
  };

  const removeLink = async (id: string) => {
    console.log('=== LINK DELETION FLOW START ===');
    console.log('Removing link with ID:', id);
    console.log('Current links before removal:', links.map(l => ({ id: l.id, url: l.url })));
    
    const linkToRemove = links.find((link: Link) => link.id === id);
    console.log('Link to remove:', linkToRemove);
    
    if (!linkToRemove) {
      console.error('Link not found for deletion:', id);
      return;
    }

    // Delete from database first
    if (profileId) {
      try {
        const { error } = await supabase
          .from('links')
          .delete()
          .eq('id', id)
          .eq('profile_id', profileId);

        if (error) {
          console.error('Error deleting link from database:', error);
          toast({
            title: "Error",
            description: "Failed to delete link. Please try again.",
            variant: "destructive"
          });
          return;
        }

        console.log('Link successfully deleted from database');
      } catch (error) {
        console.error('Error deleting link from database:', error);
        toast({
          title: "Error",
          description: "Failed to delete link. Please try again.",
          variant: "destructive"
        });
        return;
      }
    }
    
    // Update local state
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
    
    toast({
      title: "Link removed",
      description: "The link has been removed successfully.",
    });
    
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
    console.log('useLinkManagementLogic: handleCheckLink called for linkId:', linkId);
    
    const linkToAnalyze = links.find((link: Link) => link.id === linkId);
    if (!linkToAnalyze) {
      console.error('useLinkManagementLogic: Link not found with ID:', linkId);
      toast({
        title: "Error",
        description: "Link not found. Please refresh and try again.",
        variant: "destructive"
      });
      return;
    }

    if (!linkToAnalyze.url || !linkToAnalyze.url.trim()) {
      console.error('useLinkManagementLogic: Cannot analyze link without URL');
      toast({
        title: "Error",
        description: "Please enter a URL before analyzing the link.",
        variant: "destructive"
      });
      return;
    }

    console.log('useLinkManagementLogic: Link validation passed, starting analysis...');

    // Ensure the link is saved to database before analysis if profileId exists
    if (profileId) {
      try {
        console.log('useLinkManagementLogic: Saving link to database before analysis...');
        await saveLinksToDatabase(links, profileId);
        console.log('useLinkManagementLogic: Link saved successfully before analysis');
      } catch (error) {
        console.error('useLinkManagementLogic: Error saving link before analysis:', error);
        toast({
          title: "Error",
          description: "Failed to save link before analysis. Please try again.",
          variant: "destructive"
        });
        return;
      }
    }

    console.log('useLinkManagementLogic: Starting link analysis...');
    await analyzeLink(linkToAnalyze);
  }, [links, analyzeLink, profileId, saveLinksToDatabase, toast]);

  return {
    links: memoizedLinks,
    addLink,
    updateLink,
    removeLink,
    handleCheckLink,
    isAnalyzing,
    refreshLinksFromDatabase,
    saveLinksManually
  };
};

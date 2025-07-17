
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/types/link";

export const useLinkOperations = () => {
  const { toast } = useToast();
  const [loadingLinks, setLoadingLinks] = useState<Set<string>>(new Set());

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const checkLink = async (
    linkId: string, 
    links: Link[], 
    onUpdate: (updatedLinks: Link[]) => void
  ) => {
    console.log('checkLink called with:', { linkId, links, linksCount: links.length });
    
    const link = links.find((l: Link) => l.id === linkId);
    
    if (!link) {
      console.error('Link not found for ID:', linkId);
      console.log('Available link IDs:', links.map(l => ({ id: l.id, url: l.url })));
      toast({
        title: "Error",
        description: "Link not found",
        variant: "destructive"
      });
      return;
    }

    console.log('Found link:', { id: link.id, url: link.url, status: link.scraping_status });

    if (!link.url || link.url.trim() === '') {
      console.error('URL is empty or invalid:', link.url);
      toast({
        title: "Error",
        description: "Please enter a URL first",
        variant: "destructive"
      });
      return;
    }

    if (!validateUrl(link.url)) {
      console.error('URL validation failed:', link.url);
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (e.g., https://example.com)",
        variant: "destructive"
      });
      return;
    }

    console.log('Starting link analysis for:', link.url);
    setLoadingLinks(prev => new Set(prev).add(linkId));

    try {
      // Update link status to processing immediately
      const processingLinks = links.map((l: Link) =>
        l.id === linkId 
          ? { ...l, scraping_status: 'processing' as const }
          : l
      );
      onUpdate(processingLinks);

      // Get current user session
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      // Get the current profile ID from the database
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (!profileData) {
        throw new Error('Profile not found');
      }

      console.log('Starting content analysis for link:', { linkId, url: link.url });

      // Call the analyze-content edge function
      const { data, error } = await supabase.functions.invoke('analyze-content', {
        body: {
          profileId: profileData.id,
          links: [{
            id: linkId,
            url: link.url,
            title: link.title,
            description: link.description
          }]
        }
      });

      if (error) {
        console.error('Error calling analyze-content function:', error);
        throw error;
      }

      console.log('Content analysis completed:', data);

      // Fetch the updated link data from the database
      const { data: updatedLinkData, error: linkError } = await supabase
        .from('links')
        .select('*')
        .eq('id', linkId)
        .single();

      if (linkError) {
        console.error('Error fetching updated link:', linkError);
        throw linkError;
      }

      console.log('Updated link data from database:', updatedLinkData);

      // Create the updated link object with all the new data
      const updatedLink: Link = {
        id: updatedLinkData.id,
        url: updatedLinkData.url,
        title: updatedLinkData.title || '',
        description: updatedLinkData.description || '',
        scraped_content: updatedLinkData.scraped_content || '',
        content_analysis: updatedLinkData.content_analysis,
        content_summary: updatedLinkData.content_summary,
        scraped_at: updatedLinkData.scraped_at || '',
        scraping_status: (updatedLinkData.scraping_status || 'pending') as 'pending' | 'processing' | 'completed' | 'failed',
        error_message: updatedLinkData.error_message
      };

      // Update the specific link with the new data and force a re-render
      const updatedLinks = links.map((l: Link) => {
        if (l.id === linkId) {
          return updatedLink;
        }
        return l;
      });

      console.log('Final updated links array:', updatedLinks);
      console.log('Updated specific link:', updatedLink);
      
      // Force update the state immediately
      onUpdate(updatedLinks);

      toast({
        title: "Link Analyzed",
        description: "Successfully analyzed the content from your link!",
      });

    } catch (error: any) {
      console.error('Error checking link:', error);
      
      // Update link status to failed
      const updatedLinks = links.map((l: Link) =>
        l.id === linkId 
          ? { 
              ...l, 
              scraping_status: 'failed' as const,
              error_message: error.message || 'Failed to analyze link'
            }
          : l
      );

      onUpdate(updatedLinks);

      toast({
        title: "Error",
        description: "Failed to analyze the link. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoadingLinks(prev => {
        const newSet = new Set(prev);
        newSet.delete(linkId);
        return newSet;
      });
    }
  };

  return {
    loadingLinks,
    checkLink,
    validateUrl
  };
};

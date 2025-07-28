
import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/types/link";

interface UseSimpleLinkAnalysisProps {
  onLinkUpdate: (updatedLink: Link) => void;
}

export const useSimpleLinkAnalysis = ({ onLinkUpdate }: UseSimpleLinkAnalysisProps) => {
  const [analyzingLinks, setAnalyzingLinks] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const analyzeLink = useCallback(async (link: Link) => {
    if (!validateUrl(link.url)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (e.g., https://example.com)",
        variant: "destructive"
      });
      return;
    }

    const linkId = link.id;
    
    // Prevent duplicate analysis
    if (analyzingLinks.has(linkId)) {
      console.log('Link analysis already in progress for:', linkId);
      return;
    }

    setAnalyzingLinks(prev => new Set(prev).add(linkId));

    try {
      // Update link status to processing immediately
      const processingLink = { ...link, scraping_status: 'processing' as const };
      onLinkUpdate(processingLink);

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

      // The edge function updates the database, so we need to fetch the fresh data
      // Wait a moment for the database to be updated
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Fetch the updated link from the database to get the complete data
      const { data: updatedLinkData, error: fetchError } = await supabase
        .from('links')
        .select('*')
        .eq('id', linkId)
        .single();

      if (fetchError) {
        console.error('Error fetching updated link:', fetchError);
        throw fetchError;
      }

      if (!updatedLinkData) {
        throw new Error('Link not found after analysis');
      }

      console.log('Fetched updated link from database:', updatedLinkData);

      // Create the updated link object with the fresh data from database
      const updatedLink: Link = {
        id: updatedLinkData.id,
        url: updatedLinkData.url,
        title: updatedLinkData.title || '',
        description: updatedLinkData.description || '',
        scraped_content: updatedLinkData.scraped_content || '',
        content_analysis: updatedLinkData.content_analysis,
        content_summary: updatedLinkData.content_summary,
        scraped_at: updatedLinkData.scraped_at,
        scraping_status: updatedLinkData.scraping_status as 'pending' | 'processing' | 'completed' | 'failed'
      };

      onLinkUpdate(updatedLink);

      toast({
        title: "Link Analyzed",
        description: "Successfully analyzed the content from your link!",
      });

    } catch (error: any) {
      console.error('Error analyzing link:', error);
      
      // Update link status to failed
      const failedLink = { 
        ...link, 
        scraping_status: 'failed' as const,
        error_message: error.message || 'Failed to analyze link'
      };

      onLinkUpdate(failedLink);

      toast({
        title: "Error",
        description: "Failed to analyze the link. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAnalyzingLinks(prev => {
        const newSet = new Set(prev);
        newSet.delete(linkId);
        return newSet;
      });
    }
  }, [analyzingLinks, onLinkUpdate, toast]);

  return {
    analyzeLink,
    isAnalyzing: (linkId: string) => analyzingLinks.has(linkId)
  };
};

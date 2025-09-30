import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ProfileData } from "@/types/profile";
import { useCredits } from "@/hooks/useCredits";

export const useAimeoMarkdown = () => {
  const [generating, setGenerating] = useState(false);
  const [markdownContent, setMarkdownContent] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { consumeCredits, hasCredits, refreshCredits } = useCredits();

  const generateMarkdown = async (profile: ProfileData) => {
    if (generating) return;

    // Basic validation
    if (!profile.name) {
      toast({
        title: "Missing Information",
        description: "Please add your name before generating markdown.",
        variant: "destructive",
      });
      return;
    }

    // Check if user has enough credits
    if (!hasCredits(1)) {
      toast({
        title: "Insufficient Credits",
        description: "You need 1 credit to generate an Aimeo Markdown. Credits reset monthly.",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);

    try {
      // Consume credits first
      const creditsConsumed = await consumeCredits({
        action_type: 'ai_summary',
        credits_to_consume: 1,
        action_metadata: { profile_name: profile.name, type: 'markdown' }
      });

      if (!creditsConsumed) {
        return; // Error already shown by useCredits hook
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      // Get the current profile ID
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', session.user.id)
        .single();

      if (!profileData) {
        throw new Error('Profile not found. Please save your profile first.');
      }

      toast({
        title: "Generating Markdown",
        description: "Creating your comprehensive AI-readable markdown summary...",
      });

      // Generate comprehensive markdown summary
      const { data: markdownData, error: markdownError } = await supabase.functions.invoke('generate-ai-summary', {
        body: {
          profileId: profileData.id,
          profile: {
            name: profile.name,
            surname: profile.surname,
            age: profile.age,
            country: profile.country,
            workDescription: profile.workDescription,
            bio: profile.bio,
            faq: (profile as any).faq || '' // Include FAQ data
          },
          generateMarkdown: true // This triggers markdown generation
        }
      });

      if (markdownError) {
        throw markdownError;
      }

      if (markdownData?.markdown_content) {
        setMarkdownContent(markdownData.markdown_content);
        
        // Refresh credits to show updated balance
        await refreshCredits();
        
        toast({
          title: "Success!",
          description: `Comprehensive markdown generated with ${markdownData.character_count} characters from ${markdownData.sources_analyzed} sources.`,
        });
      } else {
        throw new Error('No markdown content generated');
      }

    } catch (error: any) {
      console.error('Error generating Aimeo markdown:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate markdown. Please try again.",
        variant: "destructive"
      });
    } finally {
      setGenerating(false);
    }
  };

  const loadExistingMarkdown = useCallback(async (profileId: string) => {
    if (!profileId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profile_markdown')
        .select('markdown_content, character_count, sources_analyzed, updated_at')
        .eq('profile_id', profileId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows found
        throw error;
      }

      if (data) {
        setMarkdownContent(data.markdown_content);
      }
    } catch (error: any) {
      console.error('Error loading existing markdown:', error);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array since profileId is passed as parameter

  return {
    generating,
    loading,
    markdownContent,
    generateMarkdown,
    loadExistingMarkdown,
    setMarkdownContent
  };
};
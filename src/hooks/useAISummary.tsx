
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ProfileData } from "@/types/profile";

export const useAISummary = () => {
  const [generatingAI, setGeneratingAI] = useState(false);
  const { toast } = useToast();

  const generateAISummary = async (profile: ProfileData, setProfile: (profile: ProfileData) => void) => {
    if (!profile.name) {
      toast({
        title: "Missing Information",
        description: "Please save your profile first before generating an AI summary.",
        variant: "destructive"
      });
      return;
    }

    setGeneratingAI(true);

    try {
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

      // Get links to analyze
      const { data: links } = await supabase
        .from('links')
        .select('id, url, title, description')
        .eq('profile_id', profileData.id);

      // First, analyze content if we have links
      if (links && links.length > 0) {
        toast({
          title: "Analyzing Content",
          description: "Analyzing your links to understand your expertise...",
        });

        const { error: analysisError } = await supabase.functions.invoke('analyze-content', {
          body: {
            profileId: profileData.id,
            links: links
          }
        });

        if (analysisError) {
          console.error('Content analysis error:', analysisError);
          // Continue with AI summary generation even if analysis fails
        }
      }

      toast({
        title: "Generating AI Summary",
        description: "Creating your professional persona...",
      });

      // Generate AI summary with workDescription included
      const { data: summaryData, error: summaryError } = await supabase.functions.invoke('generate-ai-summary', {
        body: {
          profileId: profileData.id,
          profile: {
            name: profile.name,
            surname: profile.surname,
            age: profile.age,
            country: profile.country,
            workDescription: profile.workDescription // Include workDescription
          },
          maxCharacters: 230 // Limit AI summary to 230 characters
        }
      });

      if (summaryError) {
        throw summaryError;
      }

      if (summaryData?.ai_summary) {
        // Create timestamp for when AI was generated
        const aiGeneratedTimestamp = new Date().toISOString();
        
        // Update the profile in the database with the timestamp
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ 
            ai_summary: summaryData.ai_summary,
            updated_at: aiGeneratedTimestamp
          })
          .eq('id', profileData.id);

        if (updateError) {
          console.error('Error updating profile with AI summary:', updateError);
        }

        // Update local profile with new AI summary and mark that persona was just generated
        setProfile({
          ...profile,
          aiSummary: summaryData.ai_summary,
          lastAIGeneratedAt: aiGeneratedTimestamp
        } as any);

        toast({
          title: "Success!",
          description: "Your AI-powered persona has been generated successfully.",
        });
      } else {
        throw new Error('No AI summary generated');
      }

    } catch (error: any) {
      console.error('Error generating AI summary:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate AI summary. Please try again.",
        variant: "destructive"
      });
    } finally {
      setGeneratingAI(false);
    }
  };

  return {
    generatingAI,
    generateAISummary
  };
};

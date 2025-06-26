
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ProfileData } from "@/types/profile";

export const useAISummary = () => {
  const [generatingAI, setGeneratingAI] = useState(false);
  const { toast } = useToast();

  const generateAISummary = async (profile: ProfileData, setProfile: (updater: (prev: ProfileData) => ProfileData) => void) => {
    if (!profile.name || !profile.bio || !profile.workDescription) {
      toast({
        title: "Missing Information",
        description: "Please complete your name, work description, and bio before generating an AI summary.",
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

      const { data, error } = await supabase.functions.invoke('generate-ai-summary', {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;

      if (data.success) {
        setProfile(prev => ({ ...prev, aiSummary: data.aiSummary }));
        toast({
          title: "AI Summary Generated!",
          description: "Your professional summary has been created successfully.",
        });
      } else {
        throw new Error(data.error || 'Failed to generate AI summary');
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

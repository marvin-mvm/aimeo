
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useCredits } from "@/hooks/useCredits";

interface PersonaGenerationData {
  name: string;
  surname?: string;
  linkType: string;
  scrapedData: {
    title: string;
    description: string;
    content: string;
    url: string;
  };
}

interface PersonaGenerationResult {
  success: boolean;
  persona: string;
  name: string;
  surname?: string;
  fullName: string;
  linkType: string;
  sourceUrl: string;
  character_count: number;
}

export const useAIPersonaGeneration = () => {
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();
  const { hasCredits } = useCredits();

  const generatePersona = async (data: PersonaGenerationData): Promise<PersonaGenerationResult | null> => {
    if (generating) return null;

    // Check if user has enough credits
    if (!hasCredits(1)) {
      toast({
        title: "Insufficient Credits",
        description: "You need 1 credit to generate an AI persona. Credits reset monthly.",
        variant: "destructive",
      });
      return null;
    }

    setGenerating(true);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        throw new Error('Not authenticated');
      }

      console.log('Generating AI persona for:', data.name);

      const { data: result, error } = await supabase.functions.invoke('generate-persona', {
        body: data,
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json',
        },
      });

      if (error) {
        console.error('Persona generation error:', error);
        throw error;
      }

      if (!result || !result.success) {
        const errorMessage = result?.error || 'Failed to generate persona';
        
        if (errorMessage.includes('Insufficient credits')) {
          toast({
            title: "Insufficient Credits",
            description: "You don't have enough credits for this action. Credits reset monthly.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error",
            description: errorMessage,
            variant: "destructive",
          });
        }
        return null;
      }

      toast({
        title: "Success!",
        description: `AI persona generated successfully with ${result.character_count} characters.`,
      });

      return result;

    } catch (error: any) {
      console.error('Error generating AI persona:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate AI persona. Please try again.",
        variant: "destructive"
      });
      return null;
    } finally {
      setGenerating(false);
    }
  };

  return {
    generating,
    generatePersona
  };
};

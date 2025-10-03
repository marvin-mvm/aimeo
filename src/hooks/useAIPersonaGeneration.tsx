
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

    // Validate name
    const hasName = data.name && data.name.trim().length > 0;
    if (!hasName) {
      toast({
        title: "Missing Name",
        description: "Please provide your name before generating an AI persona.",
        variant: "destructive",
      });
      return null;
    }

    // Validate content length - require substantial content (at least 150 characters in main content)
    const contentLength = data.scrapedData.content.trim().length;
    const combinedContent = `${data.scrapedData.title} ${data.scrapedData.description} ${data.scrapedData.content}`;
    
    // STRICT: Must have at least 150 characters in the main content field
    if (contentLength < 150) {
      toast({
        title: "Insufficient Content",
        description: "The provided link doesn't contain enough professional information. Please add a link with at least 150 characters describing your work or professional background.",
        variant: "destructive",
      });
      return null;
    }

    // Check for professional job titles or roles (more specific than generic keywords)
    const scrapedText = combinedContent.toLowerCase();
    const jobTitles = ['developer', 'designer', 'engineer', 'manager', 'specialist', 'consultant', 
                       'founder', 'ceo', 'cto', 'cfo', 'director', 'analyst', 'architect', 
                       'coordinator', 'lead', 'head of', 'vp', 'president', 'officer', 'agent',
                       'coach', 'instructor', 'teacher', 'professor', 'researcher', 'scientist'];
    const hasJobTitle = jobTitles.some(title => scrapedText.includes(title));
    
    // Check for professional experience indicators
    const experienceIndicators = ['i am a', 'i work as', 'i specialize in', 'my role', 'my position',
                                  'currently working', 'years of experience', 'expertise in', 
                                  'professional', 'my background', 'i help', 'i build', 'i create',
                                  'my work', 'my profession', 'working as', 'working in'];
    const hasExperienceIndicator = experienceIndicators.some(indicator => scrapedText.includes(indicator));
    
    // STRICT: Must have BOTH sufficient content AND work description
    if (!hasJobTitle && !hasExperienceIndicator) {
      toast({
        title: "Missing Work Description",
        description: "The provided link must clearly describe your professional role, job title, or what you do. Please add a link with your work description (e.g., LinkedIn, portfolio, or professional bio).",
        variant: "destructive",
      });
      return null;
    }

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

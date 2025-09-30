import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface UseImageGenerationReturn {
  generateImage: (prompt: string) => Promise<string | null>;
  generating: boolean;
  usage: { used: number; limit: number; resetDate: string } | null;
  fetchUsage: () => Promise<void>;
}

export const useImageGeneration = (userTier: string): UseImageGenerationReturn => {
  const [generating, setGenerating] = useState(false);
  const [usage, setUsage] = useState<{ used: number; limit: number; resetDate: string } | null>(null);
  const { toast } = useToast();

  const fetchUsage = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .rpc('get_or_create_image_usage', { p_user_id: user.id });

      if (error) throw error;

      if (data && data.length > 0) {
        const usageData = data[0];
        
        // Get limit from feature flags (you'll need to pass this or fetch it)
        setUsage({
          used: usageData.credits_used,
          limit: 0, // This should be fetched from feature flags
          resetDate: usageData.reset_date
        });
      }
    } catch (error) {
      console.error('Error fetching usage:', error);
    }
  };

  const generateImage = async (prompt: string): Promise<string | null> => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter a prompt",
        variant: "destructive",
      });
      return null;
    }

    setGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt: prompt.trim() }
      });

      if (error) {
        if (error.message.includes('429') || error.message.includes('limit')) {
          toast({
            title: "Limit Reached",
            description: "You've reached your monthly image generation limit.",
            variant: "destructive",
          });
        } else if (error.message.includes('disabled')) {
          toast({
            title: "Feature Unavailable",
            description: "Image generation is currently disabled.",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return null;
      }

      if (data.imageUrl) {
        toast({
          title: "Success!",
          description: "Image generated successfully",
        });
        
        await fetchUsage();
        return data.imageUrl;
      }

      return null;
    } catch (error: any) {
      console.error('Error generating image:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate image",
        variant: "destructive",
      });
      return null;
    } finally {
      setGenerating(false);
    }
  };

  return {
    generateImage,
    generating,
    usage,
    fetchUsage
  };
};
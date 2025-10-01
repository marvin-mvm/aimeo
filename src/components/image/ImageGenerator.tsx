import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles, Download, Image as ImageIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useFeatureFlags } from "@/hooks/useFeatureFlags";

interface ImageGeneratorProps {
  userTier: string;
}

export const ImageGenerator = ({ userTier }: ImageGeneratorProps) => {
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [usage, setUsage] = useState<{ used: number; limit: number; resetDate: string } | null>(null);
  const { toast } = useToast();
  const { flags, isEnabled } = useFeatureFlags();

  const featureEnabled = isEnabled('image_generation_enabled');
  const promoMode = isEnabled('image_generation_unlimited_promo');
  const tierFeatureEnabled = isEnabled(
    userTier === 'free' ? 'image_generation_free_enabled' : 'image_generation_starter_enabled'
  );

  // Get limit from feature flags
  const getLimitFromFlags = () => {
    const limitFlagKey = userTier === 'free' 
      ? 'image_generation_free_limit' 
      : 'image_generation_starter_limit';
    
    const limitFlag = flags.find(f => f.flag_key === limitFlagKey);
    const limitMatch = limitFlag?.description?.match(/\d+/);
    return limitMatch ? parseInt(limitMatch[0]) : (userTier === 'free' ? 5 : 20);
  };

  const fetchUsage = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .rpc('get_or_create_image_usage', { p_user_id: user.id });

      if (error) throw error;

      if (data && data.length > 0) {
        const usageData = data[0];
        const limit = getLimitFromFlags();
        
        setUsage({
          used: usageData.credits_used,
          limit: limit,
          resetDate: usageData.reset_date
        });
      }
    } catch (error) {
      console.error('Error fetching usage:', error);
    }
  };

  useEffect(() => {
    if (featureEnabled && !promoMode) {
      fetchUsage();
    }
  }, [featureEnabled, promoMode, userTier]);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Error",
        description: "Please enter a prompt",
        variant: "destructive",
      });
      return;
    }

    setGenerating(true);
    setGeneratedImage(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { prompt: prompt.trim() }
      });

      if (error) {
        if (error.message.includes('429') || error.message.includes('limit')) {
          toast({
            title: "Limit Reached",
            description: "You've reached your monthly image generation limit. Upgrade to generate more!",
            variant: "destructive",
          });
        } else {
          throw error;
        }
        return;
      }

      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        toast({
          title: "Success!",
          description: "Image generated successfully",
        });
        
        // Refresh usage
        if (!promoMode) {
          fetchUsage();
        }
      }
    } catch (error: any) {
      console.error('Error generating image:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to generate image",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;

    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `generated-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!featureEnabled || !tierFeatureEnabled) {
    return null;
  }

  const limit = getLimitFromFlags();
  const remaining = usage ? Math.max(0, limit - usage.used) : limit;
  const isLimitReached = !promoMode && limit !== 0 && remaining === 0;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI Image Generator
        </CardTitle>
        <CardDescription>
          {promoMode ? (
            <span className="text-green-600 font-semibold">🎉 Promo Active: Unlimited generations!</span>
          ) : limit === 0 ? (
            <span className="text-green-600 font-semibold">Unlimited generations available</span>
          ) : (
            <span>
              {remaining} of {limit} generations remaining this month
              {usage?.resetDate && ` • Resets on ${new Date(usage.resetDate).toLocaleDateString()}`}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Describe the image you want to generate..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !generating && handleGenerate()}
            disabled={generating || isLimitReached}
          />
          <Button 
            onClick={handleGenerate} 
            disabled={generating || !prompt.trim() || isLimitReached}
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Generating...
              </>
            ) : (
              <>
                <ImageIcon className="h-4 w-4 mr-2" />
                Generate
              </>
            )}
          </Button>
        </div>

        <div className="text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-500 p-2 rounded-md border border-amber-200 dark:border-amber-800">
          ⚠️ Make sure to download your generated image before refreshing the page or generating a new image. aimeo.ai does not save your generated images.
        </div>

        {isLimitReached && (
          <div className="text-sm text-orange-600 bg-orange-50 p-3 rounded-md">
            You've reached your monthly limit. Upgrade to Starter plan for more generations!
          </div>
        )}

        {generatedImage && (
          <div className="space-y-2">
            <div className="relative rounded-lg overflow-hidden border">
              <img 
                src={generatedImage} 
                alt="Generated image" 
                className="w-full h-auto"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={handleDownload}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              Download Image
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
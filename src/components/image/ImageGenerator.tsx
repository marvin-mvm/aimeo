import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Sparkles, Download, Image as ImageIcon, Upload, X, Link as LinkIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useFeatureFlags } from "@/hooks/useFeatureFlags";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ImageGeneratorProps {
  userTier: string;
}

export const ImageGenerator = ({ userTier }: ImageGeneratorProps) => {
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [usage, setUsage] = useState<{ used: number; limit: number; resetDate: string } | null>(null);
  const [inspirationImage, setInspirationImage] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [uploadMethod, setUploadMethod] = useState<"upload" | "url">("upload");
  const [numberOfImages, setNumberOfImages] = useState<string>("1");
  const [imageSize, setImageSize] = useState<string>("1024x1024");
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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Error",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "Error",
        description: "Image size must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    // Convert to base64 and store in memory only
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setInspirationImage(base64String);
      toast({
        title: "Image uploaded",
        description: "Your inspiration image is ready (stored temporarily in memory)",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleUrlSubmit = () => {
    if (!imageUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter an image URL",
        variant: "destructive",
      });
      return;
    }

    // Basic URL validation
    try {
      new URL(imageUrl);
      setInspirationImage(imageUrl);
      toast({
        title: "URL added",
        description: "Your inspiration image URL is ready",
      });
    } catch {
      toast({
        title: "Error",
        description: "Please enter a valid URL",
        variant: "destructive",
      });
    }
  };

  const clearInspirationImage = () => {
    setInspirationImage(null);
    setImageUrl("");
  };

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
    setGeneratedImages([]);

    try {
      const [width, height] = imageSize.split('x').map(Number);
      
      const { data, error } = await supabase.functions.invoke('generate-image', {
        body: { 
          prompt: prompt.trim(),
          inspirationImage: inspirationImage,
          numberOfImages: parseInt(numberOfImages),
          width,
          height
        }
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

      if (data.images && data.images.length > 0) {
        setGeneratedImages(data.images);
        toast({
          title: "Success!",
          description: `${data.images.length} image${data.images.length > 1 ? 's' : ''} generated successfully`,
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

  const handleDownload = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `generated-image-${Date.now()}-${index + 1}.png`;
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
    <Card className="w-full bg-slate-800/50 border-slate-700/50 backdrop-blur-sm shadow-xl shadow-indigo-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Sparkles className="h-5 w-5 text-indigo-400" />
          AI Image Generator
        </CardTitle>
        <CardDescription className="text-slate-300">
          {limit === 0 ? (
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 font-semibold">Unlimited generations available</span>
          ) : (
            <span>
              {remaining} of {limit} generations remaining this month
              {usage?.resetDate && ` • Resets on ${new Date(usage.resetDate).toLocaleDateString()}`}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Inspiration Image Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-300">
              Inspiration Image (Optional)
            </label>
            {inspirationImage && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearInspirationImage}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>

          {!inspirationImage ? (
            <Tabs value={uploadMethod} onValueChange={(v) => setUploadMethod(v as "upload" | "url")} className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-900/50 border border-slate-700/50">
                <TabsTrigger value="upload" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:border-indigo-500/30">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="url" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:border-indigo-500/30">
                  <LinkIcon className="h-4 w-4 mr-2" />
                  Image URL
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="upload" className="mt-2">
                <div className="border-2 border-dashed border-slate-600 rounded-lg p-6 text-center hover:border-slate-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="image-upload"
                    disabled={generating}
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm text-slate-300">Click to upload an image</p>
                    <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 10MB (not saved, temporary only)</p>
                  </label>
                </div>
              </TabsContent>
              
              <TabsContent value="url" className="mt-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="https://example.com/image.jpg"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    disabled={generating}
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleUrlSubmit}
                    disabled={!imageUrl.trim() || generating}
                    variant="outline"
                    className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/30 hover:bg-gradient-to-r hover:from-indigo-500/20 hover:to-purple-500/20 backdrop-blur-sm"
                  >
                    Add URL
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            <div className="relative rounded-lg overflow-hidden border border-slate-700">
              <img 
                src={inspirationImage} 
                alt="Inspiration" 
                className="w-full h-48 object-cover"
              />
              <div className="absolute top-2 right-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={clearInspirationImage}
                  className="bg-slate-900/80 hover:bg-slate-900"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <p className="text-xs text-indigo-300 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-2 rounded-lg border border-indigo-500/20 backdrop-blur-sm">
            ⚠️ Uploaded images are temporary and only stored in your browser's memory. They will be cleared when you refresh the page. aimeo.ai does not save your uploaded images.
          </p>
        </div>

        {/* Generation Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-white">
              Number of Images
            </label>
            <Select value={numberOfImages} onValueChange={setNumberOfImages} disabled={generating}>
              <SelectTrigger className="bg-slate-900/50 border-slate-700/50 hover:border-indigo-500/50 transition-colors text-white">
                <SelectValue placeholder="Select number" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700/50 backdrop-blur-sm z-50">
                <SelectItem value="1" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">1 Image</SelectItem>
                <SelectItem value="2" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">2 Images</SelectItem>
                <SelectItem value="3" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">3 Images</SelectItem>
                <SelectItem value="4" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">4 Images</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-white">
              Image Size
            </label>
            <Select value={imageSize} onValueChange={setImageSize} disabled={generating}>
              <SelectTrigger className="bg-slate-900/50 border-slate-700/50 hover:border-indigo-500/50 transition-colors text-white">
                <SelectValue placeholder="Select size" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-700/50 backdrop-blur-sm z-50">
                <SelectItem value="1024x1024" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">Square (1024x1024)</SelectItem>
                <SelectItem value="768x1024" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">Portrait (768x1024)</SelectItem>
                <SelectItem value="1024x768" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">Landscape (1024x768)</SelectItem>
                <SelectItem value="1280x720" className="text-white hover:bg-indigo-500/20 focus:bg-indigo-500/20 focus:text-white cursor-pointer">Wide (1280x720)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Prompt Section */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-300">
            {inspirationImage ? "Describe how to transform or use the inspiration image" : "Describe the image you want to generate"}
          </label>
          <div className="flex gap-2">
          <Input
            placeholder={inspirationImage ? "e.g., Make it more futuristic with neon lights" : "Describe the image you want to generate..."}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !generating && handleGenerate()}
            disabled={generating || isLimitReached}
          />
          <Button 
            onClick={handleGenerate} 
            disabled={generating || !prompt.trim() || isLimitReached}
            className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white border-0 shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-300"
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
        </div>

        <div className="text-sm text-indigo-300 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 p-3 rounded-lg border border-indigo-500/20 backdrop-blur-sm">
          ⚠️ Make sure to download your generated image before refreshing the page or generating a new image. aimeo.ai does not save your generated images.
        </div>

        {isLimitReached && (
          <div className="text-sm text-pink-300 bg-gradient-to-r from-pink-500/10 to-purple-500/10 p-3 rounded-lg border border-pink-500/20 backdrop-blur-sm">
            You've reached your monthly limit. Upgrade to Starter plan for more generations!
          </div>
        )}

        {generatedImages.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-300">
              Generated Images ({generatedImages.length})
            </h3>
            <div className={`grid gap-4 ${generatedImages.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              {generatedImages.map((imageUrl, index) => (
                <div key={index} className="space-y-2">
                  <div className="relative rounded-lg overflow-hidden border border-slate-700">
                    <img 
                      src={imageUrl} 
                      alt={`Generated image ${index + 1}`} 
                      className="w-full h-auto"
                    />
                  </div>
                  <Button 
                    onClick={() => handleDownload(imageUrl, index)}
                    className="w-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 hover:from-indigo-500/30 hover:to-purple-500/30 text-white backdrop-blur-sm transition-all duration-300"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Image {index + 1}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
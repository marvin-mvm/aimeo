import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, Link, Upload } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { useToast } from "@/hooks/use-toast";

interface EditableProfilePhotoProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const EditableProfilePhoto = ({ 
  profile, 
  onUpdate, 
  size = 'lg' 
}: EditableProfilePhotoProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState(profile.avatar_url || '');
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const getDisplayName = () => {
    if (profile.name && profile.surname) {
      return `${profile.name} ${profile.surname}`;
    }
    return profile.name || 'Your Name';
  };

  const getInitials = () => {
    if (profile.name && profile.surname) {
      return `${profile.name[0]}${profile.surname[0]}`;
    }
    return profile.name ? profile.name[0] : 'U';
  };

  const sizeClasses = {
    sm: "h-12 w-12",
    md: "h-16 w-16", 
    lg: "h-20 w-20"
  };

  const handleImageUrlSave = () => {
    if (imageUrl.trim()) {
      onUpdate({ avatar_url: imageUrl.trim() });
      toast({
        title: "Profile photo updated",
        description: "Your profile photo has been updated successfully.",
      });
      setIsOpen(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select a valid image file.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    
    try {
      // Convert file to base64 URL for preview (in a real app, you'd upload to storage)
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onUpdate({ avatar_url: result });
        toast({
          title: "Profile photo uploaded",
          description: "Your profile photo has been uploaded successfully.",
        });
        setIsOpen(false);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload failed:', error);
      toast({
        title: "Upload failed",
        description: "Failed to upload image. Please try again.",
        variant: "destructive",
      });
      setUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    onUpdate({ avatar_url: '' });
    setImageUrl('');
    toast({
      title: "Profile photo removed",
      description: "Your profile photo has been removed.",
    });
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="relative group cursor-pointer">
          <Avatar className={`${sizeClasses[size]} border-4 border-background shadow-lg ring-2 ring-primary/20 transition-all duration-200 group-hover:ring-primary/40`}>
            <AvatarImage src={profile.avatar_url || ''} alt={getDisplayName()} />
            <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground text-xl font-bold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          
          {/* Hover overlay */}
          <div className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
            <Camera className="h-6 w-6 text-white" />
          </div>
          
          {/* Edit indicator */}
          <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-primary rounded-full border-2 border-background flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
            <Camera className="h-3 w-3 text-primary-foreground" />
          </div>
        </div>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Profile Photo</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="link" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="link">Link URL</TabsTrigger>
            <TabsTrigger value="upload">Upload File</TabsTrigger>
          </TabsList>
          
          <TabsContent value="link" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL</Label>
              <Input
                id="imageUrl"
                placeholder="https://example.com/your-photo.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>
            
            {/* Preview */}
            {imageUrl && (
              <div className="flex justify-center">
                <Avatar className="h-20 w-20 border-2 border-border">
                  <AvatarImage src={imageUrl} alt="Preview" />
                  <AvatarFallback>Preview</AvatarFallback>
                </Avatar>
              </div>
            )}
            
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleImageUrlSave} disabled={!imageUrl.trim()}>
                <Link className="h-4 w-4 mr-2" />
                Save Link
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="upload" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fileUpload">Choose Image</Label>
              <Input
                id="fileUpload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploading}
              />
              <p className="text-xs text-muted-foreground">
                Maximum file size: 5MB. Supported formats: JPG, PNG, GIF, WebP
              </p>
            </div>
            
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <Button 
                variant="outline" 
                onClick={handleRemovePhoto}
                disabled={uploading}
              >
                Remove Photo
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
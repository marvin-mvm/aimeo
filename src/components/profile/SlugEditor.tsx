import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ExternalLink, Edit3, Save, X, Copy, Check, CheckCircle, Edit, Link } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ProfileData } from "@/types/profile";

interface SlugEditorProps {
  profile: ProfileData;
  profileId: string | null;
  isProfileSaved: boolean;
  compact?: boolean;
}

export const SlugEditor = ({ profile, profileId, isProfileSaved, compact = false }: SlugEditorProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [slug, setSlug] = useState("");
  const [originalSlug, setOriginalSlug] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  // Load current slug when component mounts
  useEffect(() => {
    const loadCurrentSlug = async () => {
      if (!profileId) return;

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('slug')
          .eq('id', profileId)
          .single();

        if (error) {
          console.error('Error loading slug:', error);
          return;
        }

        const currentSlug = data?.slug || '';
        setSlug(currentSlug);
        setOriginalSlug(currentSlug);
      } catch (error) {
        console.error('Error loading slug:', error);
      }
    };

    loadCurrentSlug();
  }, [profileId]);

  const generateSlug = (name: string, surname: string) => {
    const fullName = `${name} ${surname}`.trim();
    return fullName
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  };

  const handleEdit = () => {
    setIsEditing(true);
    // If no slug exists, generate one from the profile name
    if (!slug && profile.name) {
      const generatedSlug = generateSlug(profile.name, profile.surname || '');
      setSlug(generatedSlug);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSlug(originalSlug);
  };

  const validateSlug = (inputSlug: string): string | null => {
    if (!inputSlug.trim()) {
      return "URL cannot be empty";
    }
    
    // Check for spaces
    if (inputSlug.includes(' ')) {
      return "URL cannot contain spaces";
    }
    
    // Check if slug contains only valid characters (letters, numbers, hyphens, underscores)
    const slugPattern = /^[a-zA-Z0-9-_]+$/;
    if (!slugPattern.test(inputSlug)) {
      return "URL can only contain letters, numbers, hyphens, and underscores";
    }
    
    // Check length - updated to 80 character limit
    if (inputSlug.length < 3) {
      return "URL must be at least 3 characters long";
    }
    
    if (inputSlug.length > 80) {
      return "URL must be less than 80 characters long";
    }
    
    return null;
  };

  const checkSlugAvailability = async (slugToCheck: string) => {
    if (slugToCheck === originalSlug) return true; // Same as current slug
    
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .eq('slug', slugToCheck)
      .neq('id', profileId || '')
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw error;
    }

    return !data; // Available if no data found
  };

  const handleSave = async () => {
    if (!profileId) return;
    
    const validationError = validateSlug(slug);
    if (validationError) {
      toast({
        title: "Invalid URL",
        description: validationError,
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    
    try {
      // Check if slug is already taken (excluding current profile)
      const isAvailable = await checkSlugAvailability(slug);
      if (!isAvailable) {
        // Check if there's a similar slug and suggest changes
        const { data: similarSlugs } = await supabase
          .from('profiles')
          .select('slug')
          .ilike('slug', `${slug}%`)
          .neq('id', profileId)
          .limit(5);

        let suggestion = "";
        if (similarSlugs && similarSlugs.length > 0) {
          const numbers = similarSlugs
            .map(s => s.slug.replace(slug, ''))
            .filter(s => /^\d*$/.test(s))
            .map(s => parseInt(s) || 0);
          
          const nextNumber = Math.max(...numbers) + 1;
          suggestion = ` Try "${slug}${nextNumber}" instead.`;
        }

        toast({
          title: "URL not available",
          description: `This URL is already taken.${suggestion}`,
          variant: "destructive",
        });
        setSaving(false);
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ slug: slug })
        .eq('id', profileId);

      if (error) throw error;

      setIsEditing(false);
      setOriginalSlug(slug);
      
      toast({
        title: "Success",
        description: "Your profile URL has been updated!",
      });
    } catch (error) {
      console.error('Error updating slug:', error);
      toast({
        title: "Error",
        description: "Failed to update profile URL. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const profileUrl = `aimeo.ai/profile/${slug}`;

  const handleCopyUrl = async () => {
    if (slug) {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Profile URL copied to clipboard",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (compact) {
    return (
      <div className="space-y-4">
        {/* URL Display */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Your Profile URL</Label>
          <div className="flex items-center space-x-2">
            <Input
              value={profileUrl}
              readOnly
              className="font-mono text-sm bg-muted"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyUrl}
              className="flex-shrink-0"
            >
              {copied ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Slug Editor */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Customize Your URL (Max 80 characters)</Label>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground font-mono">aimeo.ai/profile/</span>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="your-name"
              disabled={!isEditing || saving}
              className="flex-1 font-mono text-sm"
              maxLength={80}
            />
          </div>
          
          {isEditing && slug.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {slug.length}/80 characters
            </p>
          )}
          
          {isEditing && !isProfileSaved && (
            <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
              ⚠️ Save your profile first to enable URL customization
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={saving || !isProfileSaved}
                className="flex-1"
              >
                {saving ? "Saving..." : "Save URL"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              disabled={!isProfileSaved}
              className="flex-1"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit URL
            </Button>
          )}
        </div>

        {!isProfileSaved && (
          <p className="text-xs text-muted-foreground">
            Complete and save your profile to customize your URL
          </p>
        )}
      </div>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <Link className="h-5 w-5 text-primary" />
          Profile URL
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* URL Display */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Your Profile URL</Label>
          <div className="flex items-center space-x-2">
            <Input
              value={profileUrl}
              readOnly
              className="font-mono text-sm bg-muted"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyUrl}
              className="flex-shrink-0"
            >
              {copied ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Slug Editor */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">Customize Your URL (Max 80 characters)</Label>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground font-mono">aimeo.ai/profile/</span>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="your-name"
              disabled={!isEditing || saving}
              className="flex-1 font-mono text-sm"
              maxLength={80}
            />
          </div>
          
          {isEditing && slug.length > 0 && (
            <p className="text-xs text-muted-foreground">
              {slug.length}/80 characters
            </p>
          )}
          
          {isEditing && !isProfileSaved && (
            <p className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
              ⚠️ Save your profile first to enable URL customization
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {isEditing ? (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={saving || !isProfileSaved}
                className="flex-1"
              >
                {saving ? "Saving..." : "Save URL"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              disabled={!isProfileSaved}
              className="flex-1"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit URL
            </Button>
          )}
        </div>

        {!isProfileSaved && (
          <p className="text-xs text-muted-foreground">
            Complete and save your profile to customize your URL
          </p>
        )}
      </CardContent>
    </Card>
  );
};
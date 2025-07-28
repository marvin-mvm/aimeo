import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Save, CheckCircle, Clock, XCircle } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLinkManagementLogic } from "@/hooks/useLinkManagementLogic";
import { ProfessionalLinksSection } from "./ProfessionalLinksSection";

interface AISummaryProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  onEditProfile?: () => void;
  isProfileSaved?: boolean;
  profileId?: string;
  onGenerateAI?: () => void;
  generatingAI?: boolean;
  onHasChanges?: (hasChanges: boolean) => void;
}

export const AISummary = ({ 
  profile, 
  onUpdate, 
  onEditProfile, 
  isProfileSaved = false, 
  profileId,
  onGenerateAI,
  generatingAI = false,
  onHasChanges
}: AISummaryProps) => {
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showRegenerateReminder, setShowRegenerateReminder] = useState(false);
  
  const originalProfileRef = useRef<any>(null);
  const { toast } = useToast();
  
  // Link management logic
  const { links, addLink, updateLink, removeLink, handleCheckLink, isAnalyzing, refreshLinksFromDatabase, saveLinksManually } = useLinkManagementLogic({
    profile,
    onUpdate,
    profileId
  });

  // Link management helper functions
  const onCheckLink = async (linkId: string) => {
    await handleCheckLink(linkId);
  };

  const onUpdateLink = async (id: string, field: keyof import("@/types/link").Link, value: string) => {
    await updateLink(id, field, value);
  };

  const onAddLink = async () => {
    return await addLink();
  };

  // Removed auto-refresh that was interfering with local state management
  // Links are now saved immediately to database when created/updated

  // Initialize the original profile reference
  useEffect(() => {
    if (isProfileSaved && !originalProfileRef.current) {
      originalProfileRef.current = {
        name: profile.name,
        surname: profile.surname,
        age: profile.age,
        country: profile.country,
        workDescription: profile.workDescription
      };
    }
  }, [isProfileSaved, profile]);

  // Detect changes (including analyzed links)
  useEffect(() => {
    if (!originalProfileRef.current) {
      setHasChanges(false);
      return;
    }

    const currentData = {
      name: profile.name,
      surname: profile.surname,
      age: profile.age,
      country: profile.country,
      workDescription: profile.workDescription
    };

    const hasChanged = JSON.stringify(currentData) !== JSON.stringify(originalProfileRef.current);
    
    setHasChanges(hasChanged);
    onHasChanges?.(hasChanged);
  }, [profile.name, profile.surname, profile.age, profile.country, profile.workDescription, onHasChanges]);

  const handleSave = async () => {
    if (!isProfileSaved || !profileId) {
      toast({
        title: "Please save your profile first",
        description: "You need to save your basic profile information before updating individual sections.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          name: profile.name,
          surname: profile.surname || null,
          age: profile.age || null,
          country: profile.country || null,
          bio: profile.workDescription || null
        })
        .eq('id', profileId)
        .eq('user_id', session.user.id);

      if (error) throw error;

      // Update the reference
      originalProfileRef.current = {
        name: profile.name,
        surname: profile.surname,
        age: profile.age,
        country: profile.country,
        workDescription: profile.workDescription
      };

      setHasChanges(false);
      setShowRegenerateReminder(true);
      toast({
        title: "Success!",
        description: "Professional profile updated successfully.",
      });
    } catch (error: any) {
      console.error('Error saving professional profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };


  return (
    <>
      <Card className="flex flex-col bg-gradient-to-br from-slate-50/50 to-blue-50/50 backdrop-blur-sm border border-white/20 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-purple-600">✨</span>
            Professional Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 flex-1">
          {/* Basic Profile Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">First Name *</Label>
                <Input
                  id="name"
                  value={profile.name}
                  onChange={(e) => onUpdate({ name: e.target.value })}
                  placeholder="Enter your first name"
                />
              </div>
              <div>
                <Label htmlFor="surname">Last Name</Label>
                <Input
                  id="surname"
                  value={profile.surname || ''}
                  onChange={(e) => onUpdate({ surname: e.target.value })}
                  placeholder="Enter your last name"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="age">Age</Label>
                <Input
                  id="age"
                  type="number"
                  min="1"
                  max="120"
                  value={profile.age || ''}
                  onChange={(e) => onUpdate({ age: parseInt(e.target.value) || 0 })}
                  placeholder="Enter your age"
                />
              </div>
              <div>
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={profile.country || ''}
                  onChange={(e) => onUpdate({ country: e.target.value })}
                  placeholder="Enter your country"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="workDescription">
                Work Description
                <span className="text-xs text-muted-foreground ml-1">
                  ({(profile.workDescription || '').length}/120)
                </span>
              </Label>
              <Input
                id="workDescription"
                value={profile.workDescription || ''}
                onChange={(e) => onUpdate({ workDescription: e.target.value })}
                placeholder="Brief description of your work"
                maxLength={120}
              />
            </div>
          </div>

          {/* Professional Links Section */}
          <ProfessionalLinksSection
            profile={profile}
            links={links}
            onAddLink={onAddLink}
            onUpdateLink={onUpdateLink}
            onDeleteLink={removeLink}
            onAnalyzeLink={onCheckLink}
            onSaveLinks={saveLinksManually}
            isAnalyzing={isAnalyzing}
          />
          
          {/* Show regenerate reminder after save or when changes detected */}
          {(showRegenerateReminder || (hasChanges && profile.aiSummary)) && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-xs text-green-700 font-medium">
                {showRegenerateReminder 
                  ? "Profile saved successfully - regenerate persona for latest information"
                  : "New profile update detected - regenerate persona for latest information"
                }
              </p>
            </div>
          )}
          
          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleSave}
              disabled={saving || !profile.name || !hasChanges}
              className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save"}
            </Button>
            
            {/* Regenerate AI Persona Button */}
            {profile.aiSummary && onGenerateAI && (
              <Button
                onClick={() => {
                  setShowRegenerateReminder(false);
                  onGenerateAI();
                }}
                disabled={generatingAI}
                variant="outline"
                className="px-4"
              >
                {generatingAI ? (
                  <>
                    <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    Updating...
                  </>
                ) : (
                  <>
                    <span className="text-purple-600 mr-2">✨</span>
                    Regenerate
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

    </>
  );
};
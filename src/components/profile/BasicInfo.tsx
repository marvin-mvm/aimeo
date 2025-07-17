
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ProfileData } from "@/types/profile";
import { useState, useEffect, useRef } from "react";
import { useProfileDatabase } from "@/hooks/useProfileDatabase";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Save } from "lucide-react";

interface BasicInfoProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  points: number;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const BasicInfo = ({
  profile,
  onUpdate,
  points,
  isProfileSaved = false,
  profileId
}: BasicInfoProps) => {
  const [workDescriptionLength, setWorkDescriptionLength] = useState(
    (profile.workDescription || '').length
  );
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const originalProfileRef = useRef<any>(null);
  const { toast } = useToast();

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

  // Detect changes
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
  }, [profile.name, profile.surname, profile.age, profile.country, profile.workDescription]);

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
      toast({
        title: "Success!",
        description: "Basic information saved successfully.",
      });
    } catch (error: any) {
      console.error('Error saving basic info:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const handleWorkDescriptionChange = (value: string) => {
    if (value.length <= 120) {
      onUpdate({ workDescription: value });
      setWorkDescriptionLength(value.length);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Basic Information
          <div className="flex items-center gap-3">
            <span className="text-sm font-normal bg-purple-100 text-purple-700 px-3 py-1 rounded-full">
              {points} points
            </span>
            {hasChanges && isProfileSaved && (
              <Button
                onClick={handleSave}
                disabled={saving || !profile.name}
                size="sm"
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save"}
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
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
              placeholder="Where are you based?"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="workDescription">
            Work description or position
            <span className="text-sm text-gray-500 ml-2">
              ({workDescriptionLength}/120)
            </span>
          </Label>
          <Textarea
            id="workDescription"
            value={profile.workDescription || ''}
            onChange={(e) => handleWorkDescriptionChange(e.target.value)}
            placeholder="Describe your current position or main work activities"
            className="resize-none"
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );
};

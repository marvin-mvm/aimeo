
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ProfileData } from "@/types/profile";

export const useProfileSaver = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const calculatePoints = (profile: ProfileData) => {
    return (profile.socialLinks.length * 10) + (profile.projects.length * 10);
  };

  const saveProfile = async (profile: ProfileData, profileId: string | null, setProfileId: (id: string) => void) => {
    if (!profile.name || !profile.bio || !profile.workDescription) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name, work description, and bio.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('Not authenticated');
      }

      let currentProfileId = profileId;

      // Create or update profile
      if (currentProfileId) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            name: profile.name,
            surname: profile.surname || null,
            nickname: profile.nickname || null,
            birthday: profile.birthday || null,
            country: profile.country || null,
            work_description: profile.workDescription || null,
            bio: profile.bio,
            points: calculatePoints(profile),
            ai_summary: profile.aiSummary || null,
            updated_at: new Date().toISOString()
          })
          .eq('id', currentProfileId);

        if (profileError) throw profileError;
      } else {
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .insert({
            user_id: session.user.id,
            name: profile.name,
            surname: profile.surname || null,
            nickname: profile.nickname || null,
            birthday: profile.birthday || null,
            country: profile.country || null,
            work_description: profile.workDescription || null,
            bio: profile.bio,
            points: calculatePoints(profile),
            ai_summary: profile.aiSummary || null
          })
          .select()
          .single();

        if (profileError) throw profileError;
        currentProfileId = profileData.id;
        setProfileId(currentProfileId);
      }

      // Save social links
      await supabase
        .from('social_links')
        .delete()
        .eq('profile_id', currentProfileId);

      if (profile.socialLinks.length > 0) {
        const socialLinksToInsert = profile.socialLinks
          .filter(link => link.platform && link.url)
          .map(link => ({
            profile_id: currentProfileId,
            platform: link.platform,
            url: link.url
          }));

        if (socialLinksToInsert.length > 0) {
          const { error: socialError } = await supabase
            .from('social_links')
            .insert(socialLinksToInsert);

          if (socialError) throw socialError;
        }
      }

      // Save projects
      await supabase
        .from('projects')
        .delete()
        .eq('profile_id', currentProfileId);

      if (profile.projects.length > 0) {
        const projectsToInsert = profile.projects
          .filter(project => project.title && project.description)
          .map(project => ({
            profile_id: currentProfileId,
            title: project.title,
            description: project.description,
            image_url: project.imageUrl || null
          }));

        if (projectsToInsert.length > 0) {
          const { error: projectsError } = await supabase
            .from('projects')
            .insert(projectsToInsert);

          if (projectsError) throw projectsError;
        }
      }

      toast({
        title: "Success!",
        description: "Your profile has been saved successfully.",
      });

    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    saveProfile,
    calculatePoints
  };
};

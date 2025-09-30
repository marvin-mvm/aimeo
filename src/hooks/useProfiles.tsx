
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface PublicProfile {
  id: string;
  name: string;
  surname?: string;
  nickname?: string;
  bio?: string;
  work_description?: string;
  country?: string;
  points: number;
  ai_summary?: string;
  project_count: number;
  social_links_count: number;
  slug?: string;
  avatar_url?: string;
}

export const useProfiles = () => {
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProfiles = async () => {
    try {
      // Use edge function to securely fetch public profiles
      const { data: response, error } = await supabase.functions.invoke('profile', {
        body: { action: 'list_public_profiles', limit: 12 }
      });

      if (error) {
        console.error('Error fetching profiles:', error);
        toast({
          title: "Error", 
          description: "Failed to load profiles. Please try again.",
          variant: "destructive"
        });
        return;
      }

      if (!response?.profiles) {
        setProfiles([]);
        return;
      }

      // Map the response to match the expected PublicProfile interface
      const profilesWithCounts = response.profiles.map((profile: any) => ({
        id: profile.id,
        name: profile.name,
        surname: profile.surname,
        nickname: profile.nickname,
        bio: profile.bio,
        work_description: profile.bio, // Map bio to work_description for compatibility
        country: profile.country,
        points: profile.points,
        ai_summary: profile.ai_summary,
        project_count: profile.project_count || 0,
        social_links_count: profile.social_links_count || 0,
        slug: profile.slug,
        avatar_url: profile.avatar_url
      }));

      setProfiles(profilesWithCounts);
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to load profiles. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  return {
    profiles,
    loading,
    refetch: fetchProfiles
  };
};

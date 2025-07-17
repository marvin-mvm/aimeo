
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
}

export const useProfiles = () => {
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchProfiles = async () => {
    try {
      // Fetch profiles with points > 0
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .gt('points', 0)
        .order('points', { ascending: false })
        .limit(12);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        toast({
          title: "Error",
          description: "Failed to load profiles. Please try again.",
          variant: "destructive"
        });
        return;
      }

      if (!profilesData) {
        setProfiles([]);
        return;
      }

      // Fetch counts for each profile
      const profilesWithCounts = await Promise.all(
        profilesData.map(async (profile) => {
          try {
            const [projectsResponse, linksResponse] = await Promise.all([
              supabase
                .from('projects')
                .select('id', { count: 'exact' })
                .eq('profile_id', profile.id),
              supabase
                .from('links')
                .select('id', { count: 'exact' })
                .eq('profile_id', profile.id)
            ]);

            return {
              ...profile,
              project_count: projectsResponse.data?.length || 0,
              social_links_count: linksResponse.data?.length || 0
            };
          } catch (error) {
            console.error('Error fetching counts for profile:', profile.id, error);
            return {
              ...profile,
              project_count: 0,
              social_links_count: 0
            };
          }
        })
      );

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


import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProfileData } from "@/types/profile";

export const useProfileLoader = () => {
  const [profileId, setProfileId] = useState<string | null>(null);

  const loadExistingProfile = async (): Promise<ProfileData> => {
    const defaultProfile: ProfileData = {
      name: '',
      surname: '',
      nickname: '',
      birthday: '',
      country: '',
      workDescription: '',
      bio: '',
      socialLinks: [],
      projects: [],
      aiSummary: ''
    };

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return defaultProfile;

      // Load profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error loading profile:', profileError);
        return defaultProfile;
      }

      if (!profileData) return defaultProfile;

      setProfileId(profileData.id);
      
      const profile: ProfileData = {
        name: profileData.name || '',
        surname: profileData.surname || '',
        nickname: profileData.nickname || '',
        birthday: profileData.birthday || '',
        country: profileData.country || '',
        workDescription: profileData.work_description || '',
        bio: profileData.bio || '',
        socialLinks: [],
        projects: [],
        aiSummary: profileData.ai_summary || ''
      };

      // Load social links
      const { data: socialLinks, error: socialError } = await supabase
        .from('social_links')
        .select('*')
        .eq('profile_id', profileData.id);

      if (socialError) {
        console.error('Error loading social links:', socialError);
      } else {
        profile.socialLinks = socialLinks.map(link => ({
          id: link.id,
          platform: link.platform,
          url: link.url
        }));
      }

      // Load projects
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('*')
        .eq('profile_id', profileData.id);

      if (projectsError) {
        console.error('Error loading projects:', projectsError);
      } else {
        profile.projects = projects.map(project => ({
          id: project.id,
          title: project.title,
          description: project.description || '',
          imageUrl: project.image_url || ''
        }));
      }

      return profile;
    } catch (error) {
      console.error('Error loading profile:', error);
      return defaultProfile;
    }
  };

  return {
    profileId,
    setProfileId,
    loadExistingProfile
  };
};


import { useState, useEffect, useRef } from "react";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useProfileFetcher } from "@/hooks/useProfileFetcher";
import { useProfileDetails } from "@/hooks/useProfileDetails";
import { ProfileData } from "@/types/profileView";

export const useProfileView = (profileId: string | undefined) => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, loading: userLoading } = useUserProfile();
  const { fetchProfileData } = useProfileFetcher();
  const { fetchProjectsLinksAndProducts } = useProfileDetails();
  const abortControllerRef = useRef<AbortController | null>(null);
  const fetchingRef = useRef<boolean>(false);

  useEffect(() => {
    if (!profileId) {
      setLoading(false);
      return;
    }

    // Wait for user loading to complete before fetching profile
    if (userLoading) {
      return;
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    // Prevent duplicate requests
    if (fetchingRef.current) {
      return;
    }

    fetchProfile(profileId);
  }, [profileId, userLoading]);

  const fetchProfile = async (id: string) => {
    try {
      fetchingRef.current = true;
      abortControllerRef.current = new AbortController();
      
      console.log('User authenticated:', !!user);
      console.log('User loading:', userLoading);
      
      const profileData = await fetchProfileData(id);
      console.log('Profile data fetched:', profileData);

      if (!profileData) {
        console.log('No profile data returned');
        setProfile(null);
        setLoading(false);
        return;
      }

      // Fetch projects, links, social_links, products, services, asks, and offers
      const { projects, links, social_links, products, services, asks, offers } = await fetchProjectsLinksAndProducts(profileData.id, user);

      const completeProfile: ProfileData = {
        id: profileData.id,
        user_id: profileData.user_id,
        name: profileData.name,
        surname: profileData.surname,
        bio: profileData.bio,
        country: profileData.country,
        points: profileData.points,
        ai_summary: profileData.ai_summary,
        avatar_url: profileData.avatar_url,
        created_at: profileData.created_at,
        slug: profileData.slug,
        is_public: profileData.is_public,
        menu_visibility: profileData.menu_visibility,
        projects,
        links,
        social_links,
        products,
        services,
        asks,
        offers
      };

      console.log('Complete profile data:', completeProfile);
      console.log('Social links in complete profile:', completeProfile.social_links);
      setProfile(completeProfile);
    } catch (error) {
      console.error('Error:', error);
      if (error.name !== 'AbortError') {
        // Error handling is now in the fetchProfileData function
      }
    } finally {
      fetchingRef.current = false;
      setLoading(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return { profile, loading, user };
};


import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProfileData } from "@/types/profile";

export const useProfileLoader = () => {
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    // Get profile ID from URL hash if available
    const hash = window.location.hash;
    if (hash.startsWith('#profile-')) {
      const id = hash.replace('#profile-', '');
      setProfileId(id);
    }
  }, []);

  const loadExistingProfile = async (): Promise<ProfileData> => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        return {
          name: '',
          surname: '',
          age: 0,
          country: '',
          socialLinks: [],
          workPlatformLinks: [],
          aiSummary: ''
        };
      }

      // Load profile data
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', session.user.id)
        .single();

      if (!profileData) {
        return {
          name: '',
          surname: '',
          age: 0,
          country: '',
          socialLinks: [],
          workPlatformLinks: [],
          aiSummary: ''
        };
      }

      setProfileId(profileData.id);

      // Load links
      const { data: links } = await supabase
        .from('links')
        .select('*')
        .eq('profile_id', profileData.id);

      // Load projects
      const { data: projects } = await supabase
        .from('projects')
        .select('*')
        .eq('profile_id', profileData.id);

      // Load social links and work platform links
      const [socialLinksResponse, workPlatformLinksResponse] = await Promise.all([
        supabase.from('social_links').select('*').eq('profile_id', profileData.id),
        supabase.from('work_platform_links').select('*').eq('profile_id', profileData.id)
      ]);

      // Load products, services, asks, and offers
      const [productsResponse, servicesResponse, asksResponse, offersResponse] = await Promise.all([
        supabase.from('products').select('*').eq('profile_id', profileData.id),
        supabase.from('services').select('*').eq('profile_id', profileData.id),
        supabase.from('asks').select('*').eq('profile_id', profileData.id),
        supabase.from('offers').select('*').eq('profile_id', profileData.id)
      ]);

      const products = productsResponse.data;
      const services = servicesResponse.data;
      const asks = asksResponse.data;
      const offers = offersResponse.data;
      const socialLinks = socialLinksResponse.data;
      const workPlatformLinks = workPlatformLinksResponse.data;

      const profile: ProfileData = {
        name: profileData.name || '',
        surname: profileData.surname || '',
        age: profileData.age || 0,
        country: profileData.country || '',
        workDescription: profileData.bio || '', // Map bio field to workDescription
        socialLinks: socialLinks?.map(sl => ({
          id: sl.id,
          platform: sl.platform,
          url: sl.url,
          verified: sl.verification_status === 'verified',
          verificationCode: sl.verification_code || '',
          postUrl: sl.post_url || ''
        })) || [],
        workPlatformLinks: workPlatformLinks?.map(wpl => ({
          id: wpl.id,
          platform: wpl.platform,
          url: wpl.url,
          title: wpl.title || ''
        })) || [],
        aiSummary: profileData.ai_summary || '',
        lastAIGeneratedAt: profileData.updated_at
      };

      // Add links, projects, products, services, asks, and offers to profile
      (profile as any).id = profileData.id;
      (profile as any).links = links || [];
      (profile as any).projects = projects?.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        url: p.image_url
      })) || [];
      (profile as any).products = products?.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        price: p.price,
        currency: p.currency,
        image_url: p.image_url,
        external_link: p.external_link,
        is_active: p.is_active
      })) || [];
      (profile as any).services = services?.map(s => ({
        id: s.id,
        title: s.title,
        description: s.description,
        price: s.price,
        currency: s.currency,
        image_url: s.image_url,
        external_link: s.external_link,
        is_active: s.is_active
      })) || [];
      (profile as any).asks = asks?.map(a => ({
        id: a.id,
        text: a.text,
        cover_photo_url: a.cover_photo_url,
        contact_link: a.contact_link,
        is_active: a.is_active
      })) || [];
      (profile as any).offers = offers?.map(o => ({
        id: o.id,
        text: o.text,
        cover_photo_url: o.cover_photo_url,
        contact_link: o.contact_link,
        is_active: o.is_active
      })) || [];

      return profile;

    } catch (error) {
      console.error('Error loading profile:', error);
      return {
        name: '',
        surname: '',
        age: 0,
        country: '',
        socialLinks: [],
        workPlatformLinks: [],
        aiSummary: ''
      };
    }
  };

  return {
    profileId,
    setProfileId,
    loadExistingProfile
  };
};

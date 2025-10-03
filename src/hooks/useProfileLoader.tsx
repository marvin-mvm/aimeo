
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

      console.log('Loaded links from database:', links);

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
        avatar_url: profileData.avatar_url || '',
        is_public: profileData.is_public || false,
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
      
      // Format links properly to match the expected interface
      (profile as any).links = links?.map(link => ({
        id: link.id,
        url: link.url,
        title: link.title || '',
        description: link.description || '',
        scraped_content: link.scraped_content,
        content_analysis: link.content_analysis,
        content_summary: link.content_summary,
        scraping_status: link.scraping_status || 'pending',
        scraped_at: link.scraped_at
      })) || [];
      
      console.log('Formatted links for profile:', (profile as any).links);
      
      (profile as any).projects = projects?.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        url: p.url,
        image_url: p.image_url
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

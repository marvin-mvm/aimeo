import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";

export const useProfileDetails = () => {
  const fetchProjectsLinksAndProducts = async (profileId: string, user: User | null) => {
    let projects = [];
    let links = [];
    let social_links = [];
    let products = [];
    let services = [];
    let asks = [];
    let offers = [];

    // Always fetch links, social_links, products, services, asks, and offers (should be publicly viewable)
    try {
      const [linksResponse, socialLinksResponse, productsResponse, servicesResponse, asksResponse, offersResponse] = await Promise.all([
        supabase
          .from('links')
          .select('id, url, title, description')
          .eq('profile_id', profileId),
        supabase
          .from('social_links')
          .select('id, platform, url')
          .eq('profile_id', profileId),
        supabase
          .from('products')
          .select('id, title, description, price, currency, image_url, external_link, is_active')
          .eq('profile_id', profileId)
          .eq('is_active', true),
        supabase
          .from('services')
          .select('id, title, description, price, currency, image_url, external_link, is_active')
          .eq('profile_id', profileId)
          .eq('is_active', true),
        supabase
          .from('asks')
          .select('id, text, cover_photo_url, contact_link, is_active')
          .eq('profile_id', profileId)
          .eq('is_active', true),
        supabase
          .from('offers')
          .select('id, text, cover_photo_url, contact_link, is_active')
          .eq('profile_id', profileId)
          .eq('is_active', true)
      ]);

      if (linksResponse.error) {
        console.error('Error fetching links:', linksResponse.error);
      } else {
        links = linksResponse.data || [];
        console.log('Links fetched successfully:', links);
      }

      if (socialLinksResponse.error) {
        console.error('Error fetching social links:', socialLinksResponse.error);
      } else {
        social_links = socialLinksResponse.data || [];
        console.log('Social links fetched successfully:', social_links);
        console.log('Social links count:', social_links.length);
        console.log('Profile ID used for social links fetch:', profileId);
      }

      if (productsResponse.error) {
        console.error('Error fetching products:', productsResponse.error);
      } else {
        products = productsResponse.data || [];
        console.log('Products fetched successfully:', products);
      }

      if (servicesResponse.error) {
        console.error('Error fetching services:', servicesResponse.error);
      } else {
        services = servicesResponse.data || [];
        console.log('Services fetched successfully:', services);
      }

      if (asksResponse.error) {
        console.error('Error fetching asks:', asksResponse.error);
      } else {
        asks = asksResponse.data || [];
        console.log('Asks fetched successfully:', asks);
      }

      if (offersResponse.error) {
        console.error('Error fetching offers:', offersResponse.error);
      } else {
        offers = offersResponse.data || [];
        console.log('Offers fetched successfully:', offers);
      }
    } catch (err) {
      console.error('Exception when fetching profile data:', err);
    }

    // Only fetch projects if user is authenticated
    if (user) {
      console.log('User is authenticated, fetching projects');
      
      try {
        const projectsResponse = await supabase
          .from('projects')
          .select('id, title, description, image_url, url')
          .eq('profile_id', profileId);

        if (projectsResponse.error) {
          console.error('Error fetching projects:', projectsResponse.error);
        } else {
          projects = projectsResponse.data || [];
          console.log('Projects fetched successfully:', projects);
        }
      } catch (err) {
        console.error('Exception when fetching projects:', err);
      }
    } else {
      console.log('User not authenticated, skipping projects but fetching links, social links and products');
    }

    return { projects, links, social_links, products, services, asks, offers };
  };

  // Keep the old method for backward compatibility
  const fetchProjectsAndSocialLinks = async (profileId: string, user: User | null) => {
    const { projects, links, social_links } = await fetchProjectsLinksAndProducts(profileId, user);
    return { projects, social_links: links }; // Return links as social_links for backward compatibility
  };

  return { fetchProjectsAndSocialLinks, fetchProjectsLinksAndProducts };
};

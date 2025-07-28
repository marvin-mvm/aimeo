import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";

export interface MenuVisibilityState {
  products: boolean;
  services: boolean;
  offers: boolean;
  asks: boolean;
  projects: boolean;
  socials: boolean;
}

const defaultVisibility: MenuVisibilityState = {
  products: true,
  services: true,
  offers: true,
  asks: true,
  projects: true,
  socials: true,
};

export const useMenuVisibility = (profileUserId?: string) => {
  const { user } = useUserProfile();
  const [visibility, setVisibility] = useState<MenuVisibilityState>(defaultVisibility);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadVisibilitySettings = async () => {
      // Use profileUserId if provided (for viewing other profiles), otherwise use current user
      const userId = profileUserId || user?.id;
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('menu_visibility')
          .eq('user_id', userId)
          .maybeSingle();

        if (error) {
          console.error('Error loading visibility settings:', error);
          setVisibility(defaultVisibility);
          return;
        }

        if (data?.menu_visibility && typeof data.menu_visibility === 'object') {
          setVisibility({ ...defaultVisibility, ...(data.menu_visibility as unknown as MenuVisibilityState) });
        } else {
          setVisibility(defaultVisibility);
        }
      } catch (error) {
        console.error('Error loading visibility settings:', error);
        setVisibility(defaultVisibility);
      } finally {
        setLoading(false);
      }
    };

    loadVisibilitySettings();
  }, [user?.id, profileUserId]);

  return {
    visibility,
    loading,
    isVisible: (section: keyof MenuVisibilityState) => visibility[section],
  };
};
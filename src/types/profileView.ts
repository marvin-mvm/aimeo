
export interface ProfileData {
  id: string;
  user_id: string;
  name: string;
  surname?: string;
  bio?: string;
  country?: string;
  points: number;
  ai_summary?: string;
  avatar_url?: string;
  created_at: string;
  slug?: string;
  is_public?: boolean;
  menu_visibility?: {
    products: boolean;
    services: boolean;
    offers: boolean;
    asks: boolean;
    projects: boolean;
    socials: boolean;
  };
  projects: Array<{
    id: string;
    title: string;
    description?: string;
    image_url?: string;
  }>;
  social_links: Array<{
    id: string;
    url: string;
    platform: string;
    title?: string;
    description?: string;
  }>;
  links: Array<{
    id: string;
    url: string;
    title?: string;
    description?: string;
  }>;
  products: Array<{
    id: string;
    title: string;
    description?: string;
    price?: number;
    currency?: string;
    image_url?: string;
    external_link?: string;
    is_active?: boolean;
  }>;
  services: Array<{
    id: string;
    title: string;
    description?: string;
    price?: number;
    currency?: string;
    image_url?: string;
    external_link?: string;
    is_active?: boolean;
  }>;
  asks: Array<{
    id: string;
    text: string;
    cover_photo_url?: string;
    is_active?: boolean;
  }>;
  offers: Array<{
    id: string;
    text: string;
    cover_photo_url?: string;
    is_active?: boolean;
  }>;
}

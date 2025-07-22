
export interface ProfileMatch {
  id: string;
  name: string;
  surname?: string;
  bio?: string;
  country?: string;
  age?: number;
  points: number;
  ai_summary?: string;
  created_at: string;
  project_count: number;
  social_links_count: number;
  asks?: Array<{
    id: string;
    text: string;
    cover_photo_url: string | null;
    contact_link: string | null;
    is_active: boolean | null;
  }>;
  offers?: Array<{
    id: string;
    text: string;
    cover_photo_url: string | null;
    contact_link: string | null;
    is_active: boolean | null;
  }>;
  services?: Array<{
    id: string;
    title: string;
    description: string | null;
    price: number | null;
    currency: string | null;
    image_url: string | null;
    external_link: string | null;
    is_active: boolean | null;
  }>;
  products?: Array<{
    id: string;
    title: string;
    description: string | null;
    price: number | null;
    currency: string | null;
    image_url: string | null;
    external_link: string | null;
    is_active: boolean | null;
  }>;
}

export interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  profiles?: ProfileMatch[];
  searchType?: 'persona' | 'products' | 'services' | 'offers' | 'asks';
  isLoading?: boolean;
}

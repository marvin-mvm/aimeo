
export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  post_url?: string;
  verification_status?: 'unverified' | 'code_generated' | 'pending' | 'verified' | 'failed';
  verification_code?: string;
  verification_date?: string;
}

export interface WorkPlatformLink {
  id: string;
  platform: string;
  url: string;
  title?: string;
}

export interface Link {
  id: string;
  url: string;
  title?: string;
  description?: string;
  scraped_content?: string;
  content_analysis?: any;
  scraped_at?: string;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  url?: string;
  image_url?: string;
}

export interface Product {
  id: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  image_url?: string;
  external_link?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Offer {
  id: string;
  text: string;
  cover_photo_url?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Ask {
  id: string;
  text: string;
  cover_photo_url?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Service {
  id: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  image_url?: string;
  external_link?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ProfileData {
  id?: string;
  user_id?: string;
  name: string;
  surname: string;
  age: number;
  country: string;
  workDescription?: string;
  bio?: string;
  avatar_url?: string;
  is_public?: boolean;
  socialLinks: SocialLink[];
  social_links?: SocialLink[];
  workPlatformLinks: WorkPlatformLink[];
  links?: Link[];
  projects?: Project[];
  products?: Product[];
  services?: Service[];
  offers?: Offer[];
  asks?: Ask[];
  faq?: string;
  aiSummary: string;
  ai_summary?: string;
  lastAIGeneratedAt?: string;
}


export interface SummaryRequest {
  profileId: string;
  profile: {
    name: string;
    surname?: string;
    age?: number;
    country?: string;
    workDescription?: string;
    bio?: string;
  };
  maxCharacters?: number;
  generateMarkdown?: boolean;
}

export interface LinkData {
  url: string;
  title?: string;
  description?: string;
  content_analysis?: any;
  content_summary?: string;
}

export interface ProjectData {
  title: string;
  description: string;
  image_url?: string;
}

export interface ProductData {
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  external_link?: string;
  image_url?: string;
  is_active: boolean;
}

export interface OfferData {
  text: string;
  cover_photo_url?: string;
  is_active: boolean;
}

export interface AskData {
  text: string;
  cover_photo_url?: string;
  is_active: boolean;
}

export interface ServiceData {
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  external_link?: string;
  image_url?: string;
  is_active: boolean;
}

export interface SocialLinkData {
  platform: string;
  url: string;
  verification_status?: string;
}

export interface WorkLinkData {
  platform: string;
  url: string;
  title?: string;
}

export interface ContentAnalysis {
  summary?: string;
  skills?: string[];
  expertise_areas?: string[];
  achievements?: string[];
  experience?: string;
}

export interface AIResponse {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

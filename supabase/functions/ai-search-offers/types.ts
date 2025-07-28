export interface SearchQuery {
  query: string;
}

export interface ProfileForAnalysis {
  id: string;
  name: string;
  surname: string | null;
  bio: string;
  country: string | null;
  age: number | null;
  ai_summary: string;
  content_summaries: string[];
  offer_summaries: string[];
}

export interface MatchedOffer {
  id: string;
  text: string;
  cover_photo_url: string | null;
  contact_link: string | null;
  is_active: boolean | null;
  profile: {
    id: string;
    name: string;
    surname: string | null;
    bio: string | null;
    country: string | null;
    age: number | null;
    points: number;
    ai_summary: string | null;
    created_at: string;
    project_count: number;
    social_links_count: number;
  };
}

export interface SearchResponse {
  matches: MatchedOffer[];
}

export interface DatabaseProfile {
  id: string;
  name: string;
  surname: string | null;
  bio: string | null;
  country: string | null;
  age: number | null;
  points: number;
  ai_summary: string | null;
  created_at: string;
  links?: Array<{
    id: string;
    url: string;
    title: string | null;
    content_summary: string | null;
  }>;
  offers?: Array<{
    id: string;
    text: string;
    cover_photo_url: string | null;
    contact_link: string | null;
    is_active: boolean | null;
  }>;
}
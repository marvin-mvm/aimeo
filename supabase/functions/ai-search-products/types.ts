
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
  product_summaries: string[];
}

export interface MatchedProfile {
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

export interface SearchResponse {
  matches: MatchedProfile[];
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

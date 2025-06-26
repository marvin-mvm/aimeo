
export interface ProfileData {
  id: string;
  name: string;
  surname?: string;
  nickname?: string;
  bio?: string;
  work_description?: string;
  country?: string;
  points: number;
  ai_summary?: string;
  created_at: string;
  projects: Array<{
    id: string;
    title: string;
    description?: string;
    image_url?: string;
  }>;
  social_links: Array<{
    id: string;
    platform: string;
    url: string;
  }>;
}

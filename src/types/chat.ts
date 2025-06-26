
export interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  profiles?: ProfileMatch[];
}

export interface ProfileMatch {
  id: string;
  name: string;
  surname?: string;
  nickname?: string;
  bio?: string;
  work_description?: string;
  country?: string;
  points: number;
  ai_summary?: string;
  project_count: number;
  social_links_count: number;
}

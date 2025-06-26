
export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  post_url?: string;
  verification_status?: 'unverified' | 'code_generated' | 'pending' | 'verified' | 'failed';
  verification_code?: string;
  verification_date?: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
}

export interface ProfileData {
  name: string;
  surname: string;
  nickname: string;
  birthday: string;
  country: string;
  workDescription: string;
  bio: string;
  socialLinks: SocialLink[];
  projects: Project[];
  aiSummary: string;
}


export interface Service {
  id: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  image_url?: string;
  external_link?: string;
  is_active?: boolean;
  profile_id?: string;
  created_at?: string;
  updated_at?: string;
}

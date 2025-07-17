export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      services: {
        Row: {
          id: string
          title: string
          description: string | null
          price: number | null
          currency: string | null
          image_url: string | null
          external_link: string | null
          is_active: boolean | null
          profile_id: string
          created_at: string
          updated_at: string
        }
      }
      profiles: {
        Row: {
          id: string
          name: string
          surname: string | null
          bio: string | null
          country: string | null
          age: number | null
          points: number
          ai_summary: string | null
          created_at: string
          updated_at: string
        }
      }
      projects: {
        Row: {
          id: string
        }
      }
      social_links: {
        Row: {
          id: string
        }
      }
    }
  }
}
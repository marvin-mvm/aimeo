export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          ai_summary: string | null
          bio: string | null
          birthday: string | null
          country: string | null
          created_at: string
          id: string
          name: string
          nickname: string | null
          points: number
          surname: string | null
          updated_at: string
          user_id: string
          work_description: string | null
        }
        Insert: {
          ai_summary?: string | null
          bio?: string | null
          birthday?: string | null
          country?: string | null
          created_at?: string
          id?: string
          name: string
          nickname?: string | null
          points?: number
          surname?: string | null
          updated_at?: string
          user_id: string
          work_description?: string | null
        }
        Update: {
          ai_summary?: string | null
          bio?: string | null
          birthday?: string | null
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          nickname?: string | null
          points?: number
          surname?: string | null
          updated_at?: string
          user_id?: string
          work_description?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          profile_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          profile_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          profile_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scraped_social_data: {
        Row: {
          account_creation_date: string | null
          age: number | null
          id: string
          location: string | null
          name: string | null
          scraped_at: string
          social_link_id: string | null
          updated_at: string
          verification_status: boolean | null
        }
        Insert: {
          account_creation_date?: string | null
          age?: number | null
          id?: string
          location?: string | null
          name?: string | null
          scraped_at?: string
          social_link_id?: string | null
          updated_at?: string
          verification_status?: boolean | null
        }
        Update: {
          account_creation_date?: string | null
          age?: number | null
          id?: string
          location?: string | null
          name?: string | null
          scraped_at?: string
          social_link_id?: string | null
          updated_at?: string
          verification_status?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "scraped_social_data_social_link_id_fkey"
            columns: ["social_link_id"]
            isOneToOne: false
            referencedRelation: "social_links"
            referencedColumns: ["id"]
          },
        ]
      }
      social_links: {
        Row: {
          code_expires_at: string | null
          created_at: string
          id: string
          last_attempt_at: string | null
          link_type: string
          platform: string
          profile_id: string
          url: string
          verification_attempts: number | null
          verification_code: string | null
          verification_date: string | null
          verification_status: string | null
        }
        Insert: {
          code_expires_at?: string | null
          created_at?: string
          id?: string
          last_attempt_at?: string | null
          link_type?: string
          platform: string
          profile_id: string
          url: string
          verification_attempts?: number | null
          verification_code?: string | null
          verification_date?: string | null
          verification_status?: string | null
        }
        Update: {
          code_expires_at?: string | null
          created_at?: string
          id?: string
          last_attempt_at?: string | null
          link_type?: string
          platform?: string
          profile_id?: string
          url?: string
          verification_attempts?: number | null
          verification_code?: string | null
          verification_date?: string | null
          verification_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_links_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_links_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "public_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_history: {
        Row: {
          attempt_status: string
          created_at: string | null
          error_message: string | null
          id: string
          profile_name_match: boolean | null
          scraped_location: string | null
          scraped_name: string | null
          social_link_id: string | null
          verification_code: string
        }
        Insert: {
          attempt_status: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          profile_name_match?: boolean | null
          scraped_location?: string | null
          scraped_name?: string | null
          social_link_id?: string | null
          verification_code: string
        }
        Update: {
          attempt_status?: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          profile_name_match?: boolean | null
          scraped_location?: string | null
          scraped_name?: string | null
          social_link_id?: string | null
          verification_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "verification_history_social_link_id_fkey"
            columns: ["social_link_id"]
            isOneToOne: false
            referencedRelation: "social_links"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      public_profiles: {
        Row: {
          ai_summary: string | null
          bio: string | null
          birthday: string | null
          country: string | null
          created_at: string | null
          id: string | null
          name: string | null
          nickname: string | null
          points: number | null
          project_count: number | null
          social_links_count: number | null
          surname: string | null
          work_description: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

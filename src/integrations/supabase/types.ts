export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      asks: {
        Row: {
          contact_link: string | null
          cover_photo_url: string | null
          created_at: string
          id: string
          is_active: boolean | null
          profile_id: string
          text: string
          updated_at: string
        }
        Insert: {
          contact_link?: string | null
          cover_photo_url?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          profile_id: string
          text: string
          updated_at?: string
        }
        Update: {
          contact_link?: string | null
          cover_photo_url?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          profile_id?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "asks_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_credit_allocation: {
        Row: {
          allocated_credits: number
          allocation_consumed: number
          consumed_credits: number
          created_at: string
          id: string
          reset_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          allocated_credits?: number
          allocation_consumed?: number
          consumed_credits?: number
          created_at?: string
          id?: string
          reset_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allocated_credits?: number
          allocation_consumed?: number
          consumed_credits?: number
          created_at?: string
          id?: string
          reset_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chatbot_rate_limits: {
        Row: {
          created_at: string
          id: string
          ip_address: unknown
          profile_id: string
          request_count: number
          window_start: string
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address: unknown
          profile_id: string
          request_count?: number
          window_start?: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: unknown
          profile_id?: string
          request_count?: number
          window_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_rate_limits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_settings: {
        Row: {
          created_at: string
          credit_protection_enabled: boolean
          credit_protection_threshold: number
          enabled: boolean
          id: string
          profile_id: string
          rate_limit_per_hour: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          credit_protection_enabled?: boolean
          credit_protection_threshold?: number
          enabled?: boolean
          id?: string
          profile_id: string
          rate_limit_per_hour?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credit_protection_enabled?: boolean
          credit_protection_threshold?: number
          enabled?: boolean
          id?: string
          profile_id?: string
          rate_limit_per_hour?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_settings_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_usage: {
        Row: {
          created_at: string
          credit_consumed: boolean
          id: string
          ip_address: unknown | null
          message_length: number | null
          profile_id: string
          rate_limited: boolean
          response_generated: boolean
          user_agent: string | null
        }
        Insert: {
          created_at?: string
          credit_consumed?: boolean
          id?: string
          ip_address?: unknown | null
          message_length?: number | null
          profile_id: string
          rate_limited?: boolean
          response_generated?: boolean
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          credit_consumed?: boolean
          id?: string
          ip_address?: unknown | null
          message_length?: number | null
          profile_id?: string
          rate_limited?: boolean
          response_generated?: boolean
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_usage_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_usage_analytics: {
        Row: {
          created_at: string
          id: string
          month_year: string
          total_consumed: number
          total_visitor_messages: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          month_year: string
          total_consumed?: number
          total_visitor_messages?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          month_year?: string
          total_consumed?: number
          total_visitor_messages?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      conversation_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          message_data: Json | null
          role: string
          search_type: string | null
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          message_data?: Json | null
          role: string
          search_type?: string | null
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          message_data?: Json | null
          role?: string
          search_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          search_type: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          search_type?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          search_type?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          action_metadata: Json | null
          action_type: string
          amount_paid: number | null
          created_at: string
          credits_used: number
          id: string
          user_id: string
        }
        Insert: {
          action_metadata?: Json | null
          action_type: string
          amount_paid?: number | null
          created_at?: string
          credits_used: number
          id?: string
          user_id: string
        }
        Update: {
          action_metadata?: Json | null
          action_type?: string
          amount_paid?: number | null
          created_at?: string
          credits_used?: number
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      feature_flags: {
        Row: {
          created_at: string
          description: string | null
          flag_key: string
          flag_name: string
          id: string
          is_enabled: boolean
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          flag_key: string
          flag_name: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          flag_key?: string
          flag_name?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      guest_search_limits: {
        Row: {
          created_at: string
          id: string
          ip_address: unknown
          last_search_at: string
          search_count: number
          search_date: string
        }
        Insert: {
          created_at?: string
          id?: string
          ip_address: unknown
          last_search_at?: string
          search_count?: number
          search_date?: string
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: unknown
          last_search_at?: string
          search_count?: number
          search_date?: string
        }
        Relationships: []
      }
      image_generation_usage: {
        Row: {
          created_at: string
          credits_used: number
          id: string
          reset_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          credits_used?: number
          id?: string
          reset_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credits_used?: number
          id?: string
          reset_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      links: {
        Row: {
          content_analysis: Json | null
          content_summary: string | null
          created_at: string
          description: string | null
          error_message: string | null
          id: string
          profile_id: string
          scraped_at: string | null
          scraped_content: string | null
          scraped_metadata: Json | null
          scraping_status: string | null
          title: string | null
          updated_at: string
          url: string
        }
        Insert: {
          content_analysis?: Json | null
          content_summary?: string | null
          created_at?: string
          description?: string | null
          error_message?: string | null
          id?: string
          profile_id: string
          scraped_at?: string | null
          scraped_content?: string | null
          scraped_metadata?: Json | null
          scraping_status?: string | null
          title?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          content_analysis?: Json | null
          content_summary?: string | null
          created_at?: string
          description?: string | null
          error_message?: string | null
          id?: string
          profile_id?: string
          scraped_at?: string | null
          scraped_content?: string | null
          scraped_metadata?: Json | null
          scraping_status?: string | null
          title?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "links_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      offers: {
        Row: {
          contact_link: string | null
          cover_photo_url: string | null
          created_at: string
          id: string
          is_active: boolean | null
          profile_id: string
          text: string
          updated_at: string
        }
        Insert: {
          contact_link?: string | null
          cover_photo_url?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          profile_id: string
          text: string
          updated_at?: string
        }
        Update: {
          contact_link?: string | null
          cover_photo_url?: string | null
          created_at?: string
          id?: string
          is_active?: boolean | null
          profile_id?: string
          text?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "offers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          currency: string | null
          description: string | null
          external_link: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          price: number | null
          profile_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string | null
          description?: string | null
          external_link?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          price?: number | null
          profile_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          description?: string | null
          external_link?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          price?: number | null
          profile_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_products_profile"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_markdown: {
        Row: {
          character_count: number
          generated_at: string
          id: string
          markdown_content: string
          profile_id: string
          sources_analyzed: number
          updated_at: string
        }
        Insert: {
          character_count?: number
          generated_at?: string
          id?: string
          markdown_content: string
          profile_id: string
          sources_analyzed?: number
          updated_at?: string
        }
        Update: {
          character_count?: number
          generated_at?: string
          id?: string
          markdown_content?: string
          profile_id?: string
          sources_analyzed?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_profile_markdown_profile"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          age: number | null
          ai_summary: string | null
          avatar_url: string | null
          bio: string | null
          country: string | null
          created_at: string
          faq: string | null
          id: string
          is_public: boolean
          menu_visibility: Json | null
          name: string
          nickname: string | null
          points: number
          slug: string | null
          surname: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          age?: number | null
          ai_summary?: string | null
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          faq?: string | null
          id?: string
          is_public?: boolean
          menu_visibility?: Json | null
          name: string
          nickname?: string | null
          points?: number
          slug?: string | null
          surname?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          age?: number | null
          ai_summary?: string | null
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          faq?: string | null
          id?: string
          is_public?: boolean
          menu_visibility?: Json | null
          name?: string
          nickname?: string | null
          points?: number
          slug?: string | null
          surname?: string | null
          updated_at?: string
          user_id?: string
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
          url: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          profile_id: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          profile_id?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          created_at: string
          currency: string | null
          description: string | null
          external_link: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          price: number | null
          profile_id: string
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          currency?: string | null
          description?: string | null
          external_link?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          price?: number | null
          profile_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          currency?: string | null
          description?: string | null
          external_link?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          price?: number | null
          profile_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_services_profile"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_links: {
        Row: {
          created_at: string
          id: string
          platform: string
          post_url: string | null
          profile_id: string
          updated_at: string
          url: string
          verification_code: string | null
          verification_date: string | null
          verification_status: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          platform: string
          post_url?: string | null
          profile_id: string
          updated_at?: string
          url: string
          verification_code?: string | null
          verification_date?: string | null
          verification_status?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          post_url?: string | null
          profile_id?: string
          updated_at?: string
          url?: string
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
        ]
      }
      user_credits: {
        Row: {
          additional_credits_remaining: number
          additional_credits_reset_date: string | null
          additional_credits_total: number
          base_credits_remaining: number
          base_credits_reset_date: string
          base_credits_total: number
          created_at: string
          credits_remaining: number
          credits_reset_date: string
          id: string
          last_payment_date: string | null
          paypal_subscription_id: string | null
          subscription_start_date: string | null
          subscription_status: string | null
          tier: string
          total_credits: number
          updated_at: string
          user_id: string
        }
        Insert: {
          additional_credits_remaining?: number
          additional_credits_reset_date?: string | null
          additional_credits_total?: number
          base_credits_remaining?: number
          base_credits_reset_date?: string
          base_credits_total?: number
          created_at?: string
          credits_remaining?: number
          credits_reset_date?: string
          id?: string
          last_payment_date?: string | null
          paypal_subscription_id?: string | null
          subscription_start_date?: string | null
          subscription_status?: string | null
          tier?: string
          total_credits?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          additional_credits_remaining?: number
          additional_credits_reset_date?: string | null
          additional_credits_total?: number
          base_credits_remaining?: number
          base_credits_reset_date?: string
          base_credits_total?: number
          created_at?: string
          credits_remaining?: number
          credits_reset_date?: string
          id?: string
          last_payment_date?: string | null
          paypal_subscription_id?: string | null
          subscription_start_date?: string | null
          subscription_status?: string | null
          tier?: string
          total_credits?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      work_platform_links: {
        Row: {
          created_at: string
          id: string
          platform: string
          profile_id: string
          title: string | null
          updated_at: string
          url: string
        }
        Insert: {
          created_at?: string
          id?: string
          platform: string
          profile_id: string
          title?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          profile_id?: string
          title?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
    }
    Views: {
      credit_sync_monitor: {
        Row: {
          allocated_credits: number | null
          allocation_reset_date: string | null
          base_credits_reset_date: string | null
          consumed_credits: number | null
          is_synchronized: boolean | null
          main_credits_remaining: number | null
          remaining_allocated: number | null
          subscription_status: string | null
          tier: string | null
          user_id: string | null
        }
        Relationships: []
      }
      rapid_consumption_alerts: {
        Row: {
          alert_level: string | null
          credits_consumed: number | null
          first_transaction: string | null
          last_transaction: string | null
          subscription_status: string | null
          tier: string | null
          time_span_seconds: number | null
          transactions_count: number | null
          transactions_per_second: number | null
          user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      allocate_chatbot_credits: {
        Args: { p_new_allocation: number; p_user_id: string }
        Returns: {
          error_message: string
          main_balance_after: number
          new_allocated: number
          new_remaining: number
          success: boolean
        }[]
      }
      check_guest_search_limit: {
        Args: { p_ip_address: unknown }
        Returns: {
          allowed: boolean
          remaining_searches: number
          reset_time: string
        }[]
      }
      check_rate_limit: {
        Args: { client_ip: unknown; profile_uuid: string; rate_limit?: number }
        Returns: boolean
      }
      check_subscription_status: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      check_user_credit_sync: {
        Args: { p_user_id: string }
        Returns: {
          allocated_credits: number
          consumed_credits: number
          is_synchronized: boolean
          issue_description: string
          main_credits_remaining: number
          remaining_allocated: number
        }[]
      }
      cleanup_guest_search_limits: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cleanup_invalid_subscriptions: {
        Args: Record<PropertyKey, never>
        Returns: {
          action_taken: string
          days_since_last_payment: number
          old_status: string
          old_tier: string
          paypal_subscription_id: string
          user_id: string
        }[]
      }
      consume_chatbot_credits: {
        Args:
          | {
              p_credits_to_consume: number
              p_idempotency_key?: string
              p_user_id: string
            }
          | { p_credits_to_consume: number; p_user_id: string }
        Returns: {
          error_message: string
          remaining: number
          success: boolean
        }[]
      }
      consume_credits: {
        Args: {
          p_action_metadata?: Json
          p_action_type: string
          p_credits_to_consume: number
          p_user_id: string
        }
        Returns: boolean
      }
      detect_credit_sync_issues: {
        Args: Record<PropertyKey, never>
        Returns: {
          allocated_credits: number
          consumed_credits: number
          main_credits_remaining: number
          remaining_allocated: number
          severity: string
          sync_issue: string
          user_id: string
        }[]
      }
      detect_rapid_credit_consumption: {
        Args: { lookback_minutes?: number }
        Returns: {
          credits_consumed: number
          first_transaction: string
          last_transaction: string
          subscription_status: string
          tier: string
          time_span_seconds: number
          transactions_count: number
          transactions_per_second: number
          user_id: string
        }[]
      }
      fix_allocation_sync_issues: {
        Args: Record<PropertyKey, never>
        Returns: {
          action_taken: string
          consumed_credits: number
          main_credits_available: number
          new_allocation: number
          old_allocation: number
          user_id: string
        }[]
      }
      fix_chatbot_allocation_overflow: {
        Args: { p_user_id: string }
        Returns: {
          allocated: number
          fixed: boolean
          new_consumed: number
          old_consumed: number
        }[]
      }
      fix_orphaned_pending_payments: {
        Args: Record<PropertyKey, never>
        Returns: {
          action_taken: string
          new_status: string
          old_status: string
          user_id: string
        }[]
      }
      generate_profile_slug: {
        Args: { p_id: string; p_name: string }
        Returns: string
      }
      get_or_create_chatbot_allocation: {
        Args: { p_user_id: string }
        Returns: {
          allocated_credits: number
          consumed_credits: number
          id: string
          remaining_credits: number
          reset_date: string
        }[]
      }
      get_or_create_chatbot_settings: {
        Args: { profile_uuid: string }
        Returns: {
          created_at: string
          credit_protection_enabled: boolean
          credit_protection_threshold: number
          enabled: boolean
          id: string
          profile_id: string
          rate_limit_per_hour: number
          updated_at: string
          user_id: string
        }[]
      }
      get_or_create_image_usage: {
        Args: { p_user_id: string }
        Returns: {
          credits_used: number
          id: string
          reset_date: string
        }[]
      }
      get_public_profile_info: {
        Args: { profile_slug: string }
        Returns: {
          ai_summary: string
          avatar_url: string
          bio: string
          created_at: string
          id: string
          name: string
          points: number
          slug: string
          surname: string
        }[]
      }
      get_user_credit_breakdown: {
        Args: { p_user_id: string }
        Returns: {
          additional_credits_remaining: number
          additional_credits_reset_date: string
          additional_credits_total: number
          base_credits_remaining: number
          base_credits_reset_date: string
          base_credits_total: number
          days_until_additional_reset: number
          days_until_base_reset: number
          subscription_status: string
          tier: string
          total_available_credits: number
        }[]
      }
      log_manual_payment: {
        Args: {
          p_amount: number
          p_payment_date: string
          p_reason: string
          p_subscription_id: string
          p_user_id: string
        }
        Returns: boolean
      }
      reset_image_generation_credits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reset_monthly_credits: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      restore_user_credits: {
        Args: {
          p_additional_credits_to_add: number
          p_base_credits_to_add: number
          p_metadata?: Json
          p_reason: string
          p_user_id: string
        }
        Returns: boolean
      }
      update_subscription_status: {
        Args: { p_payment_date?: string; p_status: string; p_user_id: string }
        Returns: boolean
      }
      upgrade_to_paid_tier: {
        Args: { p_paypal_subscription_id: string; p_user_id: string }
        Returns: boolean
      }
      upgrade_to_starter_tier: {
        Args: { p_paypal_subscription_id: string; p_user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

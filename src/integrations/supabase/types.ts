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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      about_highlights: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description: string
          icon?: string
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_config: {
        Row: {
          category: string
          created_at: string
          description: string | null
          is_locked: boolean
          is_secret: boolean
          key: string
          updated_at: string
          value: string | null
        }
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          is_locked?: boolean
          is_secret?: boolean
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          is_locked?: boolean
          is_secret?: boolean
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          budget: string | null
          company: string | null
          created_at: string
          details: string
          email: string
          full_name: string
          id: string
          phone: string | null
          services: string[]
          status: string
          subject: string
          timeline: string | null
        }
        Insert: {
          budget?: string | null
          company?: string | null
          created_at?: string
          details: string
          email: string
          full_name: string
          id?: string
          phone?: string | null
          services?: string[]
          status?: string
          subject: string
          timeline?: string | null
        }
        Update: {
          budget?: string | null
          company?: string | null
          created_at?: string
          details?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
          services?: string[]
          status?: string
          subject?: string
          timeline?: string | null
        }
        Relationships: []
      }
      experiences: {
        Row: {
          created_at: string
          current: boolean
          description: string
          employment_type: string | null
          end_date: string | null
          id: string
          location: string | null
          logo_url: string | null
          long_description: string | null
          organization: string
          sort_order: number
          start_date: string | null
          tech_stack: string[]
          title: string
          updated_at: string
          url: string | null
        }
        Insert: {
          created_at?: string
          current?: boolean
          description?: string
          employment_type?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          logo_url?: string | null
          long_description?: string | null
          organization: string
          sort_order?: number
          start_date?: string | null
          tech_stack?: string[]
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          created_at?: string
          current?: boolean
          description?: string
          employment_type?: string | null
          end_date?: string | null
          id?: string
          location?: string | null
          logo_url?: string | null
          long_description?: string | null
          organization?: string
          sort_order?: number
          start_date?: string | null
          tech_stack?: string[]
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      footer_links: {
        Row: {
          color: string
          created_at: string
          enabled: boolean
          icon: string
          id: string
          label: string
          sort_order: number
          updated_at: string
          url: string
        }
        Insert: {
          color?: string
          created_at?: string
          enabled?: boolean
          icon?: string
          id?: string
          label: string
          sort_order?: number
          updated_at?: string
          url: string
        }
        Update: {
          color?: string
          created_at?: string
          enabled?: boolean
          icon?: string
          id?: string
          label?: string
          sort_order?: number
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      nav_items: {
        Row: {
          enabled: boolean
          id: string
          label: string
          sort_order: number
          target: string
        }
        Insert: {
          enabled?: boolean
          id?: string
          label: string
          sort_order?: number
          target: string
        }
        Update: {
          enabled?: boolean
          id?: string
          label?: string
          sort_order?: number
          target?: string
        }
        Relationships: []
      }
      page_sections: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          key: string
          label: string
          sort_order: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          key: string
          label: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          key?: string
          label?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          created_at: string
          description: string
          featured: boolean
          github_url: string | null
          id: string
          long_description: string | null
          sort_order: number
          tags: string[]
          thumbnail_url: string | null
          title: string
          url: string
        }
        Insert: {
          created_at?: string
          description?: string
          featured?: boolean
          github_url?: string | null
          id?: string
          long_description?: string | null
          sort_order?: number
          tags?: string[]
          thumbnail_url?: string | null
          title: string
          url: string
        }
        Update: {
          created_at?: string
          description?: string
          featured?: boolean
          github_url?: string | null
          id?: string
          long_description?: string | null
          sort_order?: number
          tags?: string[]
          thumbnail_url?: string | null
          title?: string
          url?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          description: string
          features: string[]
          icon: string
          id: string
          sort_order: number
          starting_price: string | null
          title: string
        }
        Insert: {
          description: string
          features?: string[]
          icon?: string
          id?: string
          sort_order?: number
          starting_price?: string | null
          title: string
        }
        Update: {
          description?: string
          features?: string[]
          icon?: string
          id?: string
          sort_order?: number
          starting_price?: string | null
          title?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          about_body: string
          about_heading: string
          availability: string | null
          avatar_url: string | null
          brand_name: string
          clients_count: number
          email: string
          favicon_url: string | null
          footer_tagline: string
          full_name: string
          github_url: string | null
          hero_bio: string
          id: string
          linkedin_url: string | null
          location: string | null
          logo_show_brackets: boolean
          logo_text: string
          logo_url: string | null
          logo_width_px: number
          navbar: Json
          phone: string | null
          projects_columns: number
          projects_count: number
          resume_url: string | null
          seo_description: string | null
          seo_og_image: string | null
          seo_title: string | null
          support: string | null
          theme_dark: Json
          theme_light: Json
          titles: string[]
          updated_at: string
          whatsapp_url: string | null
          years_experience: number
        }
        Insert: {
          about_body?: string
          about_heading?: string
          availability?: string | null
          avatar_url?: string | null
          brand_name?: string
          clients_count?: number
          email?: string
          favicon_url?: string | null
          footer_tagline?: string
          full_name?: string
          github_url?: string | null
          hero_bio?: string
          id?: string
          linkedin_url?: string | null
          location?: string | null
          logo_show_brackets?: boolean
          logo_text?: string
          logo_url?: string | null
          logo_width_px?: number
          navbar?: Json
          phone?: string | null
          projects_columns?: number
          projects_count?: number
          resume_url?: string | null
          seo_description?: string | null
          seo_og_image?: string | null
          seo_title?: string | null
          support?: string | null
          theme_dark?: Json
          theme_light?: Json
          titles?: string[]
          updated_at?: string
          whatsapp_url?: string | null
          years_experience?: number
        }
        Update: {
          about_body?: string
          about_heading?: string
          availability?: string | null
          avatar_url?: string | null
          brand_name?: string
          clients_count?: number
          email?: string
          favicon_url?: string | null
          footer_tagline?: string
          full_name?: string
          github_url?: string | null
          hero_bio?: string
          id?: string
          linkedin_url?: string | null
          location?: string | null
          logo_show_brackets?: boolean
          logo_text?: string
          logo_url?: string | null
          logo_width_px?: number
          navbar?: Json
          phone?: string | null
          projects_columns?: number
          projects_count?: number
          resume_url?: string | null
          seo_description?: string | null
          seo_og_image?: string | null
          seo_title?: string | null
          support?: string | null
          theme_dark?: Json
          theme_light?: Json
          titles?: string[]
          updated_at?: string
          whatsapp_url?: string | null
          years_experience?: number
        }
        Relationships: []
      }
      skill_categories: {
        Row: {
          icon: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          icon?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          icon?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      skills: {
        Row: {
          category_id: string
          icon: string | null
          icon_library: string
          icon_name: string | null
          id: string
          level: number
          name: string
          sort_order: number
        }
        Insert: {
          category_id: string
          icon?: string | null
          icon_library?: string
          icon_name?: string | null
          id?: string
          level?: number
          name: string
          sort_order?: number
        }
        Update: {
          category_id?: string
          icon?: string | null
          icon_library?: string
          icon_name?: string | null
          id?: string
          level?: number
          name?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "skills_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "skill_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const

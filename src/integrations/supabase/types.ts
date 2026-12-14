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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      website_visit_events: {Row:{visit_day:string;visit_token:string;landing_group:string;source_group:string};Insert:{visit_token:string;landing_group?:string;source_group?:string};Update:never;Relationships:[]}
      website_traffic_daily: {Row:{visit_day:string;landing_group:string;source_group:string;visits:number};Insert:never;Update:never;Relationships:[]}
      website_visit_totals: {Row:{id:number;total_visits:number;latest_day:string;daily_visits:number};Insert:never;Update:never;Relationships:[]}
      training_topic_progress: {
        Row: {user_id:string;module_id:string;topic_key:string;completed_at:string}
        Insert: {user_id?:string;module_id:string;topic_key:string}
        Update: never
        Relationships: []
      }
      training_study_positions: {
        Row: {user_id:string;module_id:string;topic_key:string;notes:string;updated_at:string}
        Insert: {user_id?:string;module_id:string;topic_key:string;notes?:string}
        Update: {topic_key?:string;notes?:string}
        Relationships: []
      }
      historical_certificates: {
        Row: {id:string;recipient_name:string;program_name:string;original_issue_date:string|null;issued_at:string|null;revoked_at:string|null;created_at:string;created_by:string|null}
        Insert: {recipient_name:string;program_name:string;original_issue_date?:string|null}
        Update: {recipient_name?:string;program_name?:string;original_issue_date?:string|null;issued_at?:string;revoked_at?:string}
        Relationships: []
      }
      training_certificates: {
        Row: {id:string;user_id:string;category:string;recipient_name:string;program_name:string;module_count:number;average_score:number;issued_at:string;issued_by:string|null;revoked_at:string|null}
        Insert: {user_id:string;category:string}
        Update: {revoked_at:string}
        Relationships: []
      }
      training_submissions: {
        Row: { id:string; user_id:string; module_id:string; response:string; work_url:string|null; status:'submitted'|'approved'|'revision_requested'; feedback:string|null; reviewed_at:string|null; reviewed_by:string|null; submitted_at:string; score:number|null }
        Insert: { module_id:string; response:string; work_url?:string|null }
        Update: { status?:'approved'|'revision_requested'; feedback?:string|null; score?:number }
        Relationships: []
      }
      training_enrollments: {
        Row: {user_id:string;category:string;status:'pending'|'approved'|'rejected'|'revoked';requested_at:string;updated_at:string;fee_rwf:number;payment_instructions:string|null;payment_reference:string|null;payment_verified_at:string|null;payment_verified_by:string|null}
        Insert: {category:string}
        Update: {status:'approved'|'rejected'|'revoked';payment_reference?:string}
        Relationships: []
      }
      training_module_catalog: {
        Row: {id:string;category:string;position:number;title:string;sessions:number;outcomes:string}
        Insert: never
        Update: never
        Relationships: []
      }
      training_practice_questions: {
        Row: { id:string; module_id:string; position:number; topic:string; question:string; options:string[]; correct_index:number; explanation:string; status:'draft'|'published'|'archived'; updated_at:string }
        Insert: { module_id:string; position:number; topic:string; question:string; options:string[]; correct_index:number; explanation:string; status?:'draft'|'published'|'archived' }
        Update: { position?:number; topic?:string; question?:string; options?:string[]; correct_index?:number; explanation?:string; status?:'draft'|'published'|'archived' }
        Relationships: []
      }
      training_lessons: {
        Row: { id:string; module_id:string; position:number; title:string; objective:string; lesson_body:string; practice:string; check_question:string; check_answer:string; status:'draft'|'published'|'archived'; created_at:string; updated_at:string }
        Insert: { module_id:string; position:number; title:string; objective:string; lesson_body:string; practice:string; check_question:string; check_answer:string; status?:'draft'|'published'|'archived' }
        Update: { position?:number; title?:string; objective?:string; lesson_body?:string; practice?:string; check_question?:string; check_answer?:string; status?:'draft'|'published'|'archived' }
        Relationships: []
      }
      training_modules: {
        Row: { id:string; category:string; position:number; title:string; sessions:number; topics:string; outcomes:string; practical_task:string; resource_url:string|null; status:'draft'|'published'|'archived'; created_at:string; updated_at:string }
        Insert: { category:string; position:number; title:string; sessions:number; topics:string; outcomes:string; practical_task:string; resource_url?:string|null; status?:'draft'|'published'|'archived' }
        Update: { position?:number; title?:string; sessions?:number; topics?:string; outcomes?:string; practical_task?:string; resource_url?:string|null; status?:'draft'|'published'|'archived' }
        Relationships: []
      }
      program_settings: {
        Row: { category: string; name: string; headline: string; description: string; duration: string | null; frequency: string | null; total_sessions: string | null; fee_rwf:number; payment_instructions:string|null; updated_at: string }
        Insert: { category: string; name: string; headline: string; description: string; duration?: string | null; frequency?: string | null; total_sessions?: string | null; fee_rwf?:number; payment_instructions?:string|null }
        Update: { name?: string; headline?: string; description?: string; duration?: string | null; frequency?: string | null; total_sessions?: string | null; fee_rwf?:number; payment_instructions?:string|null }
        Relationships: []
      }
      site_settings: {
        Row: { id: number; hero_title: string; hero_description: string; contact_location: string; contact_email: string; contact_phone: string; updated_at: string }
        Insert: { id?: number; hero_title: string; hero_description: string; contact_location: string; contact_email: string; contact_phone: string; updated_at?: string }
        Update: { hero_title?: string; hero_description?: string; contact_location?: string; contact_email?: string; contact_phone?: string }
        Relationships: []
      }
      projects: {
        Row: { id: string; title: string; description: string; category: string; website_url: string | null; status: 'draft' | 'published' | 'archived'; created_at: string; updated_at: string; created_by: string | null }
        Insert: { title: string; description: string; category: string; website_url?: string | null; status?: 'draft' | 'published' | 'archived' }
        Update: { title?: string; description?: string; category?: string; website_url?: string | null; status?: 'draft' | 'published' | 'archived' }
        Relationships: []
      }
      assessments: {
        Row: {
          consistency_score: number
          recorded_by: string | null
          source: 'self' | 'admin'
          created_at: string
          id: string
          market_value_score: number
          potential_score: number
          skill_score: number
          talent_tier: string
          tis_score: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consistency_score?: number
          created_at?: string
          id?: string
          market_value_score?: number
          potential_score?: number
          skill_score?: number
          talent_tier?: string
          tis_score?: number
          user_id: string
        }
        Update: {
          consistency_score?: number
          created_at?: string
          id?: string
          market_value_score?: number
          potential_score?: number
          skill_score?: number
          talent_tier?: string
          tis_score?: number
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          approved_at: string | null
          approved_by: string | null
          created_at: string
          education_level: string | null
          full_name: string
          gender: string | null
          id: string
          location: string | null
          phone: string | null
          status: string
          talent_category: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          education_level?: string | null
          full_name: string
          gender?: string | null
          id?: string
          location?: string | null
          phone?: string | null
          status?: string
          talent_category?: string | null
          user_id: string
        }
        Update: {
          age?: number | null
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          education_level?: string | null
          full_name?: string
          gender?: string | null
          id?: string
          location?: string | null
          phone?: string | null
          status?: string
          talent_category?: string | null
          user_id?: string
        }
        Relationships: []
      }
      program_content: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          file_type: string
          file_url: string
          additional_images: string[]
          id: string
          program_category: string
          publish_date: string | null
          published: boolean | null
          tags: string[] | null
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          additional_images?: string[]
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_type: string
          file_url: string
          id?: string
          program_category: string
          publish_date?: string | null
          published?: boolean | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          additional_images?: string[]
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_type?: string
          file_url?: string
          id?: string
          program_category?: string
          publish_date?: string | null
          published?: boolean | null
          tags?: string[] | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      verify_training_certificate: { Args: {p_reference:string;p_name:string}; Returns: {program_name:string;issued_at:string;valid:boolean}[] }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const

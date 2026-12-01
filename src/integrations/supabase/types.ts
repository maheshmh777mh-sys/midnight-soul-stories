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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      chat_reads: {
        Row: {
          connection_id: string
          id: string
          read_at: string
          user_id: string
        }
        Insert: {
          connection_id: string
          id?: string
          read_at?: string
          user_id: string
        }
        Update: {
          connection_id?: string
          id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_reads_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_themes: {
        Row: {
          bubble_opacity: number
          connection_id: string
          id: string
          owner_id: string
          wallpaper_path: string | null
        }
        Insert: {
          bubble_opacity?: number
          connection_id: string
          id?: string
          owner_id: string
          wallpaper_path?: string | null
        }
        Update: {
          bubble_opacity?: number
          connection_id?: string
          id?: string
          owner_id?: string
          wallpaper_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_themes_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_themes_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      connections: {
        Row: {
          created_at: string
          id: string
          recipient_id: string
          sender_id: string
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          recipient_id: string
          sender_id: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          recipient_id?: string
          sender_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "connections_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connections_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          connection_id: string
          created_at: string
          id: string
          kind: string
          media_path: string | null
          reaction: string | null
          secret: boolean
          sender_id: string
        }
        Insert: {
          body?: string
          connection_id: string
          created_at?: string
          id?: string
          kind?: string
          media_path?: string | null
          reaction?: string | null
          secret?: boolean
          sender_id: string
        }
        Update: {
          body?: string
          connection_id?: string
          created_at?: string
          id?: string
          kind?: string
          media_path?: string | null
          reaction?: string | null
          secret?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pin_secrets: {
        Row: {
          blocked_until: string | null
          failures: number
          pin_hash: string
          user_id: string
        }
        Insert: {
          blocked_until?: string | null
          failures?: number
          pin_hash: string
          user_id: string
        }
        Update: {
          blocked_until?: string | null
          failures?: number
          pin_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pin_secrets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          display_name: string
          font_style: string
          id: string
          mood: string
          soul_code: string | null
        }
        Insert: {
          avatar_path?: string | null
          created_at?: string
          display_name?: string
          font_style?: string
          id: string
          mood?: string
          soul_code?: string | null
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          display_name?: string
          font_style?: string
          id?: string
          mood?: string
          soul_code?: string | null
        }
        Relationships: []
      }
      shared_memories: {
        Row: {
          author_id: string
          body: string
          connection_id: string
          created_at: string
          id: string
          memory_date: string | null
          title: string
        }
        Insert: {
          author_id: string
          body?: string
          connection_id: string
          created_at?: string
          id?: string
          memory_date?: string | null
          title: string
        }
        Update: {
          author_id?: string
          body?: string
          connection_id?: string
          created_at?: string
          id?: string
          memory_date?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_memories_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_memories_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "connections"
            referencedColumns: ["id"]
          },
        ]
      }
      stories: {
        Row: {
          body: string
          created_at: string
          expires_at: string
          id: string
          layout: Json
          lyric: string | null
          media_kind: string
          media_path: string | null
          owner_id: string
          track: Json | null
        }
        Insert: {
          body?: string
          created_at?: string
          expires_at?: string
          id?: string
          layout?: Json
          lyric?: string | null
          media_kind?: string
          media_path?: string | null
          owner_id: string
          track?: Json | null
        }
        Update: {
          body?: string
          created_at?: string
          expires_at?: string
          id?: string
          layout?: Json
          lyric?: string | null
          media_kind?: string
          media_path?: string | null
          owner_id?: string
          track?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "stories_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_settings: {
        Row: {
          hidden_friend_ids: string[]
          owner_id: string
        }
        Insert: {
          hidden_friend_ids?: string[]
          owner_id: string
        }
        Update: {
          hidden_friend_ids?: string[]
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_settings_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      story_views: {
        Row: {
          story_id: string
          viewed_at: string
          viewer_id: string
        }
        Insert: {
          story_id: string
          viewed_at?: string
          viewer_id: string
        }
        Update: {
          story_id?: string
          viewed_at?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_views_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "story_views_viewer_id_fkey"
            columns: ["viewer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vault_entries: {
        Row: {
          body: string
          created_at: string
          id: string
          media_path: string | null
          mood: string
          owner_id: string
          title: string
          unlock_at: string | null
        }
        Insert: {
          body?: string
          created_at?: string
          id?: string
          media_path?: string | null
          mood?: string
          owner_id: string
          title: string
          unlock_at?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          media_path?: string | null
          mood?: string
          owner_id?: string
          title?: string
          unlock_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vault_entries_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_read_media: { Args: { media_name: string }; Returns: boolean }
      chat_member: { Args: { chat: string }; Returns: boolean }
      list_vault: {
        Args: never
        Returns: {
          body: string
          created_at: string
          id: string
          media_path: string
          mood: string
          title: string
          unlock_at: string
        }[]
      }
      mark_story_viewed: { Args: { story: string }; Returns: undefined }
      setup_soul: {
        Args: { code: string; nickname: string; secret: string }
        Returns: undefined
      }
      story_visible: { Args: { story_owner: string }; Returns: boolean }
      verify_pin: { Args: { secret: string }; Returns: boolean }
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
    Enums: {},
  },
} as const

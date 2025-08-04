export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instanciate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "12.2.12 (cd3cf9e)"
  }
  public: {
    Tables: {
      api_request_log: {
        Row: {
          endpoint: string
          id: string
          rate_limit_remaining: number | null
          rate_limit_reset: number | null
          response_time_ms: number | null
          status_code: number | null
          timestamp: string | null
        }
        Insert: {
          endpoint: string
          id?: string
          rate_limit_remaining?: number | null
          rate_limit_reset?: number | null
          response_time_ms?: number | null
          status_code?: number | null
          timestamp?: string | null
        }
        Update: {
          endpoint?: string
          id?: string
          rate_limit_remaining?: number | null
          rate_limit_reset?: number | null
          response_time_ms?: number | null
          status_code?: number | null
          timestamp?: string | null
        }
        Relationships: []
      }
      artist_platform_stats: {
        Row: {
          artist_id: string | null
          engagement_rate: number | null
          followers: number | null
          growth_rate: number | null
          id: string
          last_updated: string | null
          monthly_listeners: number | null
          platform: string
          popularity: number | null
          subscribers: number | null
          video_views: number | null
        }
        Insert: {
          artist_id?: string | null
          engagement_rate?: number | null
          followers?: number | null
          growth_rate?: number | null
          id?: string
          last_updated?: string | null
          monthly_listeners?: number | null
          platform: string
          popularity?: number | null
          subscribers?: number | null
          video_views?: number | null
        }
        Update: {
          artist_id?: string | null
          engagement_rate?: number | null
          followers?: number | null
          growth_rate?: number | null
          id?: string
          last_updated?: string | null
          monthly_listeners?: number | null
          platform?: string
          popularity?: number | null
          subscribers?: number | null
          video_views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_platform_stats_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artists: {
        Row: {
          chartmetric_id: string
          created_at: string | null
          current_city: string | null
          genres: string[] | null
          hometown_city: string | null
          id: string
          image_url: string | null
          instagram_handle: string | null
          name: string
          spotify_artist_ids: string[] | null
          tiktok_handle: string | null
          updated_at: string | null
          verified: boolean | null
          youtube_artist_ids: string[] | null
        }
        Insert: {
          chartmetric_id: string
          created_at?: string | null
          current_city?: string | null
          genres?: string[] | null
          hometown_city?: string | null
          id?: string
          image_url?: string | null
          instagram_handle?: string | null
          name: string
          spotify_artist_ids?: string[] | null
          tiktok_handle?: string | null
          updated_at?: string | null
          verified?: boolean | null
          youtube_artist_ids?: string[] | null
        }
        Update: {
          chartmetric_id?: string
          created_at?: string | null
          current_city?: string | null
          genres?: string[] | null
          hometown_city?: string | null
          id?: string
          image_url?: string | null
          instagram_handle?: string | null
          name?: string
          spotify_artist_ids?: string[] | null
          tiktok_handle?: string | null
          updated_at?: string | null
          verified?: boolean | null
          youtube_artist_ids?: string[] | null
        }
        Relationships: []
      }
      chart_positions: {
        Row: {
          artist_id: string | null
          chart_name: string
          country: string | null
          created_at: string | null
          date: string
          id: string
          movement: number | null
          platform: string | null
          position: number
          track_id: string | null
        }
        Insert: {
          artist_id?: string | null
          chart_name: string
          country?: string | null
          created_at?: string | null
          date: string
          id?: string
          movement?: number | null
          platform?: string | null
          position: number
          track_id?: string | null
        }
        Update: {
          artist_id?: string | null
          chart_name?: string
          country?: string | null
          created_at?: string | null
          date?: string
          id?: string
          movement?: number | null
          platform?: string | null
          position?: number
          track_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chart_positions_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_positions_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      chartmetric_tokens: {
        Row: {
          access_token: string
          created_at: string | null
          expires_at: string
          id: string
          updated_at: string | null
        }
        Insert: {
          access_token: string
          created_at?: string | null
          expires_at: string
          id?: string
          updated_at?: string | null
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expires_at?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      fan_metrics: {
        Row: {
          artist_id: string | null
          city_id: string
          city_name: string
          country_code: string
          fan_count: number
          id: string
          last_updated: string | null
          latitude: number | null
          longitude: number | null
        }
        Insert: {
          artist_id?: string | null
          city_id: string
          city_name: string
          country_code: string
          fan_count: number
          id?: string
          last_updated?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Update: {
          artist_id?: string | null
          city_id?: string
          city_name?: string
          country_code?: string
          fan_count?: number
          id?: string
          last_updated?: string | null
          latitude?: number | null
          longitude?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fan_metrics_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      global_charts: {
        Row: {
          chart_name: string
          country: string
          created_at: string | null
          date: string
          id: string
          movement: number | null
          platform: string
          position: number
          track_id: string | null
        }
        Insert: {
          chart_name: string
          country: string
          created_at?: string | null
          date: string
          id?: string
          movement?: number | null
          platform: string
          position: number
          track_id?: string | null
        }
        Update: {
          chart_name?: string
          country?: string
          created_at?: string | null
          date?: string
          id?: string
          movement?: number | null
          platform?: string
          position?: number
          track_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "global_charts_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      playlist_placements: {
        Row: {
          added_date: string | null
          artist_id: string | null
          created_at: string | null
          curator: string | null
          followers: number | null
          id: string
          platform: string | null
          playlist_id: string
          playlist_name: string
          position: number | null
          removed_date: string | null
          track_id: string | null
        }
        Insert: {
          added_date?: string | null
          artist_id?: string | null
          created_at?: string | null
          curator?: string | null
          followers?: number | null
          id?: string
          platform?: string | null
          playlist_id: string
          playlist_name: string
          position?: number | null
          removed_date?: string | null
          track_id?: string | null
        }
        Update: {
          added_date?: string | null
          artist_id?: string | null
          created_at?: string | null
          curator?: string | null
          followers?: number | null
          id?: string
          platform?: string | null
          playlist_id?: string
          playlist_name?: string
          position?: number | null
          removed_date?: string | null
          track_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "playlist_placements_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "playlist_placements_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      track_platform_stats: {
        Row: {
          comments: number | null
          id: string
          last_updated: string | null
          likes: number | null
          platform: string
          playlist_reach: number | null
          shares: number | null
          skip_rate: number | null
          streams: number | null
          track_id: string | null
          views: number | null
        }
        Insert: {
          comments?: number | null
          id?: string
          last_updated?: string | null
          likes?: number | null
          platform: string
          playlist_reach?: number | null
          shares?: number | null
          skip_rate?: number | null
          streams?: number | null
          track_id?: string | null
          views?: number | null
        }
        Update: {
          comments?: number | null
          id?: string
          last_updated?: string | null
          likes?: number | null
          platform?: string
          playlist_reach?: number | null
          shares?: number | null
          skip_rate?: number | null
          streams?: number | null
          track_id?: string | null
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "track_platform_stats_track_id_fkey"
            columns: ["track_id"]
            isOneToOne: false
            referencedRelation: "tracks"
            referencedColumns: ["id"]
          },
        ]
      }
      tracks: {
        Row: {
          artist_id: string | null
          chartmetric_id: string
          created_at: string | null
          duration_ms: number | null
          id: string
          image_url: string | null
          name: string
          release_date: string | null
          spotify_track_id: string | null
          youtube_track_id: string | null
        }
        Insert: {
          artist_id?: string | null
          chartmetric_id: string
          created_at?: string | null
          duration_ms?: number | null
          id?: string
          image_url?: string | null
          name: string
          release_date?: string | null
          spotify_track_id?: string | null
          youtube_track_id?: string | null
        }
        Update: {
          artist_id?: string | null
          chartmetric_id?: string
          created_at?: string | null
          duration_ms?: number | null
          id?: string
          image_url?: string | null
          name?: string
          release_date?: string | null
          spotify_track_id?: string | null
          youtube_track_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tracks_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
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

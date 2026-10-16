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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_access_state: {
        Row: {
          blocked: boolean
          reason: string | null
          user_id: string
        }
        Insert: {
          blocked?: boolean
          reason?: string | null
          user_id: string
        }
        Update: {
          blocked?: boolean
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      command_entries: {
        Row: {
          created_at: string
          id: string
          kind: string
          payload: Json
          title: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          payload?: Json
          title?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          payload?: Json
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      drive_changes: {
        Row: {
          created_at: string
          id: number
          item_id: string
          op: string
          user_id: string
          version: number
        }
        Insert: {
          created_at?: string
          id?: never
          item_id: string
          op: string
          user_id: string
          version: number
        }
        Update: {
          created_at?: string
          id?: never
          item_id?: string
          op?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      drive_devices: {
        Row: {
          created_at: string
          id: string
          last_cursor: number
          last_seen_at: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_cursor?: number
          last_seen_at?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_cursor?: number
          last_seen_at?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      drive_items: {
        Row: {
          content_hash: string | null
          created_at: string
          deleted_at: string | null
          id: string
          mime_type: string | null
          name: string
          parent_id: string | null
          size_bytes: number
          storage_path: string | null
          type: string
          updated_at: string
          user_id: string
          version: number
        }
        Insert: {
          content_hash?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          mime_type?: string | null
          name: string
          parent_id?: string | null
          size_bytes?: number
          storage_path?: string | null
          type: string
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          content_hash?: string | null
          created_at?: string
          deleted_at?: string | null
          id?: string
          mime_type?: string | null
          name?: string
          parent_id?: string | null
          size_bytes?: number
          storage_path?: string | null
          type?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "drive_items_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "drive_items"
            referencedColumns: ["id"]
          },
        ]
      }
      pc_connections: {
        Row: {
          history: Json
          inventory: Json | null
          readings: Json
          token_hash: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          history?: Json
          inventory?: Json | null
          readings?: Json
          token_hash: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          history?: Json
          inventory?: Json | null
          readings?: Json
          token_hash?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      pc_messages: {
        Row: {
          author: string
          body: string
          created_at: string
          delivered: boolean
          id: string
          kind: string
          user_id: string
        }
        Insert: {
          author: string
          body: string
          created_at?: string
          delivered?: boolean
          id?: string
          kind?: string
          user_id: string
        }
        Update: {
          author?: string
          body?: string
          created_at?: string
          delivered?: boolean
          id?: string
          kind?: string
          user_id?: string
        }
        Relationships: []
      }
      pc_requests: {
        Row: {
          args: Json
          created_at: string
          id: string
          needs_approval: boolean
          result: Json | null
          status: string
          summary: string
          tool: string
          updated_at: string
          user_id: string
        }
        Insert: {
          args?: Json
          created_at?: string
          id?: string
          needs_approval?: boolean
          result?: Json | null
          status?: string
          summary?: string
          tool: string
          updated_at?: string
          user_id: string
        }
        Update: {
          args?: Json
          created_at?: string
          id?: string
          needs_approval?: boolean
          result?: Json | null
          status?: string
          summary?: string
          tool?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "owner"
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
      app_role: ["owner"],
    },
  },
} as const

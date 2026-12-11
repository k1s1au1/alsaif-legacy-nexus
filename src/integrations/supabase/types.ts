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
      account_requests: {
        Row: {
          birth_calendar: string
          birth_date: string | null
          birth_date_hijri: string | null
          created_at: string
          email: string
          father_name: string
          first_name: string
          gender: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name: string
          id: string
          note: string | null
          phone: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["account_request_status"]
          terms_accepted: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_calendar?: string
          birth_date?: string | null
          birth_date_hijri?: string | null
          created_at?: string
          email: string
          father_name: string
          first_name: string
          gender?: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name: string
          id?: string
          note?: string | null
          phone: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["account_request_status"]
          terms_accepted?: boolean
          updated_at?: string
        }
        Update: {
          birth_calendar?: string
          birth_date?: string | null
          birth_date_hijri?: string | null
          created_at?: string
          email?: string
          father_name?: string
          first_name?: string
          gender?: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name?: string
          id?: string
          note?: string | null
          phone?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["account_request_status"]
          terms_accepted?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      admin_activity_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json | null
          id: string
          target_user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          target_user_id?: string | null
        }
        Relationships: []
      }
      anonymous_suggestions: {
        Row: {
          content: string
          created_at: string
          id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: string | null
        }
        Relationships: []
      }
      archive_albums: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          title: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          title?: string
        }
        Relationships: []
      }
      archive_items: {
        Row: {
          album_id: string | null
          caption: string | null
          created_at: string
          expires_at: string | null
          id: string
          media_type: Database["public"]["Enums"]["archive_media_type"]
          pinned: boolean
          section: Database["public"]["Enums"]["archive_section"]
          storage_path: string
          updated_at: string
          uploader_id: string
        }
        ComputedFields: never
        Insert: {
          album_id?: string | null
          caption?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          media_type: Database["public"]["Enums"]["archive_media_type"]
          pinned?: boolean
          section?: Database["public"]["Enums"]["archive_section"]
          storage_path: string
          updated_at?: string
          uploader_id: string
        }
        Update: {
          album_id?: string | null
          caption?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          media_type?: Database["public"]["Enums"]["archive_media_type"]
          pinned?: boolean
          section?: Database["public"]["Enums"]["archive_section"]
          storage_path?: string
          updated_at?: string
          uploader_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "archive_items_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "archive_albums"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_transfers: {
        Row: {
          amount: number
          created_at: string
          fund_transaction_id: string | null
          id: string
          note: string | null
          receipt_url: string | null
          reference_number: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          sender_name: string
          status: Database["public"]["Enums"]["bank_transfer_status"]
          submitted_by: string
          transferred_at: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          fund_transaction_id?: string | null
          id?: string
          note?: string | null
          receipt_url?: string | null
          reference_number?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sender_name: string
          status?: Database["public"]["Enums"]["bank_transfer_status"]
          submitted_by: string
          transferred_at?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          fund_transaction_id?: string | null
          id?: string
          note?: string | null
          receipt_url?: string | null
          reference_number?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          sender_name?: string
          status?: Database["public"]["Enums"]["bank_transfer_status"]
          submitted_by?: string
          transferred_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_transfers_fund_transaction_id_fkey"
            columns: ["fund_transaction_id"]
            isOneToOne: false
            referencedRelation: "fund_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      bug_reports: {
        Row: {
          body: string
          created_at: string
          id: string
          image_url: string | null
          reporter_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          image_url?: string | null
          reporter_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          image_url?: string | null
          reporter_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      conversation_participants: {
        Row: {
          archived_at: string | null
          can_send: boolean
          conversation_id: string
          id: string
          joined_at: string
          last_read_at: string
          muted: boolean
          role: Database["public"]["Enums"]["conv_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          can_send?: boolean
          conversation_id: string
          id?: string
          joined_at?: string
          last_read_at?: string
          muted?: boolean
          role?: Database["public"]["Enums"]["conv_role"]
          user_id: string
        }
        Update: {
          archived_at?: string | null
          can_send?: boolean
          conversation_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string
          muted?: boolean
          role?: Database["public"]["Enums"]["conv_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          avatar_url: string | null
          created_at: string
          created_by: string | null
          id: string
          kind: Database["public"]["Enums"]["conversation_kind"]
          last_message_at: string
          send_permission: Database["public"]["Enums"]["group_send_permission"]
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind: Database["public"]["Enums"]["conversation_kind"]
          last_message_at?: string
          send_permission?: Database["public"]["Enums"]["group_send_permission"]
          title?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["conversation_kind"]
          last_message_at?: string
          send_permission?: Database["public"]["Enums"]["group_send_permission"]
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      daily_site_visits: {
        Row: {
          recorded_at: string
          user_id: string
          visit_date: string
        }
        ComputedFields: never
        Insert: {
          recorded_at?: string
          user_id: string
          visit_date: string
        }
        Update: {
          recorded_at?: string
          user_id?: string
          visit_date?: string
        }
        Relationships: []
      }
      event_attendees: {
        Row: {
          created_at: string
          event_id: string
          id: string
          rsvp: Database["public"]["Enums"]["event_rsvp"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          rsvp?: Database["public"]["Enums"]["event_rsvp"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          rsvp?: Database["public"]["Enums"]["event_rsvp"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_attendees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_invitees: {
        Row: {
          created_at: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_invitees_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          cover_image_url: string | null
          created_at: string
          created_by: string
          description: string | null
          ends_at: string | null
          event_type: Database["public"]["Enums"]["event_type"]
          id: string
          location: string | null
          location_url: string | null
          pinned: boolean
          starts_at: string
          status: Database["public"]["Enums"]["event_status"]
          title: string
          updated_at: string
          visibility: Database["public"]["Enums"]["event_visibility"]
        }
        ComputedFields: never
        Insert: {
          cover_image_url?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          ends_at?: string | null
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          location?: string | null
          location_url?: string | null
          pinned?: boolean
          starts_at: string
          status?: Database["public"]["Enums"]["event_status"]
          title: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Update: {
          cover_image_url?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          ends_at?: string | null
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          location?: string | null
          location_url?: string | null
          pinned?: boolean
          starts_at?: string
          status?: Database["public"]["Enums"]["event_status"]
          title?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["event_visibility"]
        }
        Relationships: []
      }
      family_project_contributions: {
        Row: {
          amount: number
          contributor_id: string | null
          created_at: string
          id: string
          note: string | null
          project_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          contributor_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          project_id: string
        }
        Update: {
          amount?: number
          contributor_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_project_contributions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "family_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      family_projects: {
        Row: {
          created_at: string
          description: string
          fund_allocation: number
          fund_transaction_id: string | null
          goal_amount: number
          id: string
          proposed_by: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["family_project_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          fund_allocation?: number
          fund_transaction_id?: string | null
          goal_amount: number
          id?: string
          proposed_by?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["family_project_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string
          fund_allocation?: number
          fund_transaction_id?: string | null
          goal_amount?: number
          id?: string
          proposed_by?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["family_project_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_projects_fund_transaction_id_fkey"
            columns: ["fund_transaction_id"]
            isOneToOne: false
            referencedRelation: "fund_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      family_tree_extras: {
        Row: {
          created_at: string
          created_by: string | null
          father_name: string | null
          first_name: string
          grandfather_name: string | null
          id: string
          parent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          father_name?: string | null
          first_name: string
          grandfather_name?: string | null
          id?: string
          parent_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          father_name?: string | null
          first_name?: string
          grandfather_name?: string | null
          id?: string
          parent_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      fund_transactions: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          description: string
          id: string
          occurred_at: string
          type: Database["public"]["Enums"]["fund_tx_type"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          description: string
          id?: string
          occurred_at?: string
          type: Database["public"]["Enums"]["fund_tx_type"]
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          occurred_at?: string
          type?: Database["public"]["Enums"]["fund_tx_type"]
          updated_at?: string
        }
        Relationships: []
      }
      majlis_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          post_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          post_id: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          post_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "majlis_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "majlis_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      majlis_posts: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["majlis_post_kind"]
          pinned: boolean
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["majlis_post_kind"]
          pinned?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["majlis_post_kind"]
          pinned?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      meeting_attendees: {
        Row: {
          companions_count: number
          created_at: string
          id: string
          meeting_id: string
          rsvp: Database["public"]["Enums"]["meeting_rsvp"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          companions_count?: number
          created_at?: string
          id?: string
          meeting_id: string
          rsvp?: Database["public"]["Enums"]["meeting_rsvp"]
          updated_at?: string
          user_id: string
        }
        Update: {
          companions_count?: number
          created_at?: string
          id?: string
          meeting_id?: string
          rsvp?: Database["public"]["Enums"]["meeting_rsvp"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_attendees_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      meeting_presentations: {
        Row: {
          created_at: string
          created_by: string
          external_url: string | null
          file_path: string | null
          id: string
          kind: string
          meeting_id: string
          slides: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          external_url?: string | null
          file_path?: string | null
          id?: string
          kind: string
          meeting_id: string
          slides?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          external_url?: string | null
          file_path?: string | null
          id?: string
          kind?: string
          meeting_id?: string
          slides?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "meeting_presentations_meeting_id_fkey"
            columns: ["meeting_id"]
            isOneToOne: false
            referencedRelation: "meetings"
            referencedColumns: ["id"]
          },
        ]
      }
      meetings: {
        Row: {
          created_at: string
          created_by: string
          description: string | null
          duration_minutes: number | null
          id: string
          location: string | null
          location_url: string | null
          minutes: string | null
          scheduled_at: string
          status: Database["public"]["Enums"]["meeting_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          location?: string | null
          location_url?: string | null
          minutes?: string | null
          scheduled_at: string
          status?: Database["public"]["Enums"]["meeting_status"]
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          description?: string | null
          duration_minutes?: number | null
          id?: string
          location?: string | null
          location_url?: string | null
          minutes?: string | null
          scheduled_at?: string
          status?: Database["public"]["Enums"]["meeting_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      member_post_comments: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "member_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      member_post_votes: {
        Row: {
          created_at: string
          id: string
          option_index: number
          post_id: string
          voter_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          option_index: number
          post_id: string
          voter_id: string
        }
        Update: {
          created_at?: string
          id?: string
          option_index?: number
          post_id?: string
          voter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_post_votes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "member_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      member_posts: {
        Row: {
          author_id: string
          body: string | null
          created_at: string
          id: string
          image_urls: string[]
          kind: string
          pinned: boolean
          poll_options: Json | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body?: string | null
          created_at?: string
          id?: string
          image_urls?: string[]
          kind?: string
          pinned?: boolean
          poll_options?: Json | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          body?: string | null
          created_at?: string
          id?: string
          image_urls?: string[]
          kind?: string
          pinned?: boolean
          poll_options?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      message_deliveries: {
        Row: {
          conversation_id: string
          delivered_at: string | null
          id: string
          message_id: string
          read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          delivered_at?: string | null
          id?: string
          message_id: string
          read_at?: string | null
          user_id: string
        }
        Update: {
          conversation_id?: string
          delivered_at?: string | null
          id?: string
          message_id?: string
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_deliveries_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_deliveries_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string
          emoji: string
          id: string
          message_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emoji: string
          id?: string
          message_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          emoji?: string
          id?: string
          message_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          attachment_duration_ms: number | null
          attachment_mime: string | null
          attachment_name: string | null
          attachment_size: number | null
          attachment_url: string | null
          body: string | null
          conversation_id: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          kind: Database["public"]["Enums"]["message_kind"]
          reply_to_id: string | null
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          attachment_duration_ms?: number | null
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_size?: number | null
          attachment_url?: string | null
          body?: string | null
          conversation_id: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["message_kind"]
          reply_to_id?: string | null
          sender_id: string
        }
        Update: {
          attachment_duration_ms?: number | null
          attachment_mime?: string | null
          attachment_name?: string | null
          attachment_size?: number | null
          attachment_url?: string | null
          body?: string | null
          conversation_id?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          kind?: Database["public"]["Enums"]["message_kind"]
          reply_to_id?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          admin: boolean
          chat: boolean
          community: boolean
          created_at: string
          entertainment: boolean
          finance: boolean
          meetings: boolean
          news: boolean
          occasions: boolean
          requests: boolean
          tasks: boolean
          trips: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin?: boolean
          chat?: boolean
          community?: boolean
          created_at?: string
          entertainment?: boolean
          finance?: boolean
          meetings?: boolean
          news?: boolean
          occasions?: boolean
          requests?: boolean
          tasks?: boolean
          trips?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          admin?: boolean
          chat?: boolean
          community?: boolean
          created_at?: string
          entertainment?: boolean
          finance?: boolean
          meetings?: boolean
          news?: boolean
          occasions?: boolean
          requests?: boolean
          tasks?: boolean
          trips?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      phone_login_codes: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          phone_key: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          phone_key: string
          user_id: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          phone_key?: string
          user_id?: string
        }
        Relationships: []
      }
      private_request_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          request_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          request_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          request_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "private_request_messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "private_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      private_requests: {
        Row: {
          author_id: string
          body: string
          created_at: string
          id: string
          status: Database["public"]["Enums"]["private_request_status"]
          title: string
          updated_at: string
          visibility: Database["public"]["Enums"]["private_request_visibility"]
        }
        ComputedFields: never
        Insert: {
          author_id: string
          body: string
          created_at?: string
          id?: string
          status?: Database["public"]["Enums"]["private_request_status"]
          title: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["private_request_visibility"]
        }
        Update: {
          author_id?: string
          body?: string
          created_at?: string
          id?: string
          status?: Database["public"]["Enums"]["private_request_status"]
          title?: string
          updated_at?: string
          visibility?: Database["public"]["Enums"]["private_request_visibility"]
        }
        Relationships: []
      }
      profile_change_requests: {
        Row: {
          changes: NonNullable<Json>
          created_at: string
          current_values: NonNullable<Json>
          id: string
          reason: string | null
          review_note: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          changes: NonNullable<Json>
          created_at?: string
          current_values?: NonNullable<Json>
          id?: string
          reason?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          changes?: NonNullable<Json>
          created_at?: string
          current_values?: NonNullable<Json>
          id?: string
          reason?: string | null
          review_note?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profile_phones: {
        Row: {
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profile_phones_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          allowed_sections: Json | null
          arabic_name: string | null
          avatar_url: string | null
          birth_calendar: string
          birth_date: string | null
          birth_date_hijri: string | null
          bottom_nav_prefs: Json | null
          created_at: string
          father_name: string | null
          fcm_token: string | null
          first_name: string | null
          full_name: string | null
          gender: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name: string | null
          id: string
          is_active: boolean
          parent_id: string | null
          terms_accepted_at: string | null
          theme_color: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_sections?: Json | null
          arabic_name?: string | null
          avatar_url?: string | null
          birth_calendar?: string
          birth_date?: string | null
          birth_date_hijri?: string | null
          bottom_nav_prefs?: Json | null
          created_at?: string
          father_name?: string | null
          fcm_token?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name?: string | null
          id: string
          is_active?: boolean
          parent_id?: string | null
          terms_accepted_at?: string | null
          theme_color?: string | null
          updated_at?: string
        }
        Update: {
          allowed_sections?: Json | null
          arabic_name?: string | null
          avatar_url?: string | null
          birth_calendar?: string
          birth_date?: string | null
          birth_date_hijri?: string | null
          bottom_nav_prefs?: Json | null
          created_at?: string
          father_name?: string | null
          fcm_token?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name?: string | null
          id?: string
          is_active?: boolean
          parent_id?: string | null
          terms_accepted_at?: string | null
          theme_color?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          platform?: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      section_heads: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          section: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          section: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          section?: string
          user_id?: string
        }
        Relationships: []
      }
      secure_vault: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          is_encrypted: boolean
          owner_id: string
          shared_with: string[]
          storage_path: string | null
          title: string
          unlock_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_encrypted?: boolean
          owner_id: string
          shared_with?: string[]
          storage_path?: string | null
          title: string
          unlock_at?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_encrypted?: boolean
          owner_id?: string
          shared_with?: string[]
          storage_path?: string | null
          title?: string
          unlock_at?: string | null
        }
        Relationships: []
      }
      system_backups: {
        Row: {
          actor_id: string
          bytes_size: number
          created_at: string
          details: NonNullable<Json>
          id: string
          rows_count: number
          scope: string
          tables_count: number
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          bytes_size?: number
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          rows_count?: number
          scope?: string
          tables_count?: number
        }
        Update: {
          actor_id?: string
          bytes_size?: number
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          rows_count?: number
          scope?: string
          tables_count?: number
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assignee_id: string | null
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          priority: Database["public"]["Enums"]["task_priority"]
          progress: number
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assignee_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"]
          progress?: number
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          assignee_id?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          priority?: Database["public"]["Enums"]["task_priority"]
          progress?: number
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      trip_attendees: {
        Row: {
          approval_version: number
          companions_count: number
          created_at: string
          id: string
          status: string
          trip_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approval_version?: number
          companions_count?: number
          created_at?: string
          id?: string
          status?: string
          trip_id: string
          user_id: string
        }
        Update: {
          approval_version?: number
          companions_count?: number
          created_at?: string
          id?: string
          status?: string
          trip_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_attendees_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_items: {
        Row: {
          assigned_to: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          notes: string | null
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by: string
          id?: string
          name: string
          notes?: string | null
          trip_id: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          notes?: string | null
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_items_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trip_items_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trip_preferences: {
        Row: {
          date_id: string | null
          destination_id: string | null
          interested: boolean
          revision: number
          trip_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          date_id?: string | null
          destination_id?: string | null
          interested?: boolean
          revision: number
          trip_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          date_id?: string | null
          destination_id?: string | null
          interested?: boolean
          revision?: number
          trip_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trip_preferences_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "trips"
            referencedColumns: ["id"]
          },
        ]
      }
      trips: {
        Row: {
          accommodation_type: string | null
          approval_version: number
          approved_at: string | null
          approved_by: string | null
          badge: string | null
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          image_url: string | null
          location: string | null
          location_url: string | null
          planning_dates: NonNullable<Json>
          planning_destinations: NonNullable<Json>
          planning_revision: number
          start_date: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accommodation_type?: string | null
          approval_version?: number
          approved_at?: string | null
          approved_by?: string | null
          badge?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          location_url?: string | null
          planning_dates?: NonNullable<Json>
          planning_destinations?: NonNullable<Json>
          planning_revision?: number
          start_date?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          accommodation_type?: string | null
          approval_version?: number
          approved_at?: string | null
          approved_by?: string | null
          badge?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          image_url?: string | null
          location?: string | null
          location_url?: string | null
          planning_dates?: NonNullable<Json>
          planning_destinations?: NonNullable<Json>
          planning_revision?: number
          start_date?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      tv_login_rate_limits: {
        Row: {
          attempts: number
          rate_key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          rate_key: string
          window_start: string
        }
        Update: {
          attempts?: number
          rate_key?: string
          window_start?: string
        }
        Relationships: []
      }
      tv_login_requests: {
        Row: {
          approval_hash: string
          approved_user_id: string | null
          claimed_at: string | null
          code: string
          created_at: string
          device_hash: string
          expires_at: string
          id: string
          last_polled_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          approval_hash: string
          approved_user_id?: string | null
          claimed_at?: string | null
          code: string
          created_at?: string
          device_hash: string
          expires_at: string
          id: string
          last_polled_at?: string | null
          status?: string
        }
        Update: {
          approval_hash?: string
          approved_user_id?: string | null
          claimed_at?: string | null
          code?: string
          created_at?: string
          device_hash?: string
          expires_at?: string
          id?: string
          last_polled_at?: string | null
          status?: string
        }
        Relationships: []
      }
      user_presence: {
        Row: {
          last_seen_at: string
          status: Database["public"]["Enums"]["presence_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          last_seen_at?: string
          status?: Database["public"]["Enums"]["presence_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          last_seen_at?: string
          status?: Database["public"]["Enums"]["presence_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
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
      approve_trip_plan: {
        Args: {
          _end_date: string
          _location: string
          _revision: number
          _start_date: string
          _trip_id: string
        }
        Returns: {
          accommodation_type: string | null
          approval_version: number
          approved_at: string | null
          approved_by: string | null
          badge: string | null
          created_at: string
          created_by: string | null
          description: string | null
          end_date: string | null
          id: string
          image_url: string | null
          location: string | null
          location_url: string | null
          planning_dates: NonNullable<Json>
          planning_destinations: NonNullable<Json>
          planning_revision: number
          start_date: string | null
          status: string
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "trips"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      archive_cleanup_expired: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      assign_user_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      call_send_push: {
        Args: { _body: string; _exclude: string; _title: string; _url: string }
        Returns: undefined
      }
      call_send_push_users: {
        Args: {
          _body: string
          _title: string
          _url: string
          _user_ids: string[]
        }
        Returns: undefined
      }
      can_create_official_occasion: { Args: { _u: string }; Returns: boolean }
      can_manage_archive_item: {
        Args: {
          _album: string
          _section: string
          _uploader: string
          _user: string
        }
        Returns: boolean
      }
      can_manage_roles: { Args: { _u: string }; Returns: boolean }
      can_manage_section: {
        Args: { _section: string; _user: string }
        Returns: boolean
      }
      can_run_full_backup: { Args: { _u: string }; Returns: boolean }
      can_user_send: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      can_view_event: { Args: { _event: string; _u: string }; Returns: boolean }
      can_view_private_request: {
        Args: { _r: string; _u: string }
        Returns: boolean
      }
      can_view_vault_item: {
        Args: { _owner: string; _shared: string[]; _u: string; _unlock: string }
        Returns: boolean
      }
      claim_push_token: {
        Args: { _platform: string; _token: string }
        Returns: undefined
      }
      count_fcm_tokens: { Args: Record<PropertyKey, never>; Returns: number }
      find_member_by_login_phone: { Args: { _phone: string }; Returns: string }
      find_or_create_direct: { Args: { _other: string }; Returns: string }
      get_member_phone: { Args: { _user: string }; Returns: string }
      get_my_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          allowed_sections: Json | null
          arabic_name: string | null
          avatar_url: string | null
          birth_calendar: string
          birth_date: string | null
          birth_date_hijri: string | null
          bottom_nav_prefs: Json | null
          created_at: string
          father_name: string | null
          fcm_token: string | null
          first_name: string | null
          full_name: string | null
          gender: Database["public"]["Enums"]["gender_type"] | null
          grandfather_name: string | null
          id: string
          is_active: boolean
          parent_id: string | null
          terms_accepted_at: string | null
          theme_color: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      get_today_site_visit_count: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_chairman: { Args: { _u: string }; Returns: boolean }
      is_conversation_admin: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      is_conversation_member: {
        Args: { _conv: string; _user: string }
        Returns: boolean
      }
      is_council_leadership: { Args: { _u: string }; Returns: boolean }
      is_family_member: { Args: { _u: string }; Returns: boolean }
      is_guest: { Args: { _user_id: string }; Returns: boolean }
      is_technical_admin: { Args: { _u: string }; Returns: boolean }
      is_vice_chairman: { Args: { _u: string }; Returns: boolean }
      log_admin_action: {
        Args: { _action: string; _details?: Json; _target?: string }
        Returns: undefined
      }
      manages_section: {
        Args: { _section: string; _u: string }
        Returns: boolean
      }
      mark_conversation_read: {
        Args: { _conversation_id: string }
        Returns: undefined
      }
      normalize_section: { Args: { _s: string }; Returns: string }
      occasion_push_image: {
        Args: { _audience: string; _design: number; _type: string }
        Returns: string
      }
      phone_login_key: { Args: { _phone: string }; Returns: string }
      public_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      push_content_for_url: {
        Args: { _fallback: string; _url: string }
        Returns: Json
      }
      release_push_token: { Args: { _token: string }; Returns: undefined }
      review_profile_change_request: {
        Args: { _approve: boolean; _id: string; _note?: string }
        Returns: undefined
      }
      save_trip_preference: {
        Args: {
          _date_id: string
          _destination_id: string
          _interested: boolean
          _revision: number
          _trip_id: string
        }
        Returns: {
          date_id: string | null
          destination_id: string | null
          interested: boolean
          revision: number
          trip_id: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "trip_preferences"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_trip_attendance: {
        Args: {
          _companions: number
          _status: string
          _trip_id: string
          _version: number
        }
        Returns: Json
      }
      set_trip_item_state: {
        Args: { _action: string; _item_id: string }
        Returns: {
          assigned_to: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          notes: string | null
          trip_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "trip_items"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_profile_change_request: {
        Args: { _changes: Json; _reason?: string }
        Returns: string
      }
      tv_login_take_rate_limit: {
        Args: { _key: string; _limit: number; _window: string }
        Returns: boolean
      }
    }
    Enums: {
      account_request_status: "pending" | "approved" | "rejected"
      app_role:
        | "admin"
        | "manager"
        | "member"
        | "chairman"
        | "head_meetings"
        | "head_events"
        | "head_trips"
        | "head_finance"
        | "head_heritage"
        | "guest"
        | "vice_chairman"
        | "technical_admin"
      archive_media_type: "image" | "video"
      archive_section: "family" | "meetings" | "events" | "trips"
      bank_transfer_status: "pending" | "approved" | "rejected"
      conv_role: "owner" | "admin" | "member"
      conversation_kind: "direct" | "group"
      event_rsvp: "going" | "not_going" | "maybe"
      event_status: "scheduled" | "cancelled" | "completed"
      event_type:
        | "wedding"
        | "birthday"
        | "graduation"
        | "religious"
        | "social"
        | "other"
      event_visibility: "public" | "private" | "official"
      family_project_status:
        | "pending"
        | "approved"
        | "rejected"
        | "completed"
        | "cancelled"
      fund_tx_type: "contribution" | "expense"
      gender_type: "male" | "female"
      group_send_permission: "all" | "admins" | "selected"
      majlis_post_kind: "announcement" | "discussion" | "complaint"
      meeting_rsvp: "going" | "not_going" | "maybe"
      meeting_status: "scheduled" | "cancelled" | "completed"
      message_kind: "text" | "image" | "video" | "audio" | "file"
      presence_status: "online" | "offline"
      private_request_status:
        | "new"
        | "seen"
        | "in_progress"
        | "awaiting_member"
        | "resolved"
        | "closed"
      private_request_visibility: "leadership" | "chairman_only"
      task_priority: "low" | "medium" | "high"
      task_status: "todo" | "in_progress" | "done"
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
      account_request_status: ["pending", "approved", "rejected"],
      app_role: [
        "admin",
        "manager",
        "member",
        "chairman",
        "head_meetings",
        "head_events",
        "head_trips",
        "head_finance",
        "head_heritage",
        "guest",
        "vice_chairman",
        "technical_admin",
      ],
      archive_media_type: ["image", "video"],
      archive_section: ["family", "meetings", "events", "trips"],
      bank_transfer_status: ["pending", "approved", "rejected"],
      conv_role: ["owner", "admin", "member"],
      conversation_kind: ["direct", "group"],
      event_rsvp: ["going", "not_going", "maybe"],
      event_status: ["scheduled", "cancelled", "completed"],
      event_type: [
        "wedding",
        "birthday",
        "graduation",
        "religious",
        "social",
        "other",
      ],
      event_visibility: ["public", "private", "official"],
      family_project_status: [
        "pending",
        "approved",
        "rejected",
        "completed",
        "cancelled",
      ],
      fund_tx_type: ["contribution", "expense"],
      gender_type: ["male", "female"],
      group_send_permission: ["all", "admins", "selected"],
      majlis_post_kind: ["announcement", "discussion", "complaint"],
      meeting_rsvp: ["going", "not_going", "maybe"],
      meeting_status: ["scheduled", "cancelled", "completed"],
      message_kind: ["text", "image", "video", "audio", "file"],
      presence_status: ["online", "offline"],
      private_request_status: [
        "new",
        "seen",
        "in_progress",
        "awaiting_member",
        "resolved",
        "closed",
      ],
      private_request_visibility: ["leadership", "chairman_only"],
      task_priority: ["low", "medium", "high"],
      task_status: ["todo", "in_progress", "done"],
    },
  },
} as const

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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      admin_availability_slots: {
        Row: {
          admin_id: string | null
          config_id: string | null
          created_at: string
          created_by: string | null
          current_bookings: number
          date: string
          description: string | null
          end_time: string
          id: string
          is_available: boolean
          is_blocked: boolean | null
          is_default_slot: boolean | null
          max_bookings: number
          slot_type: string | null
          start_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_id?: string | null
          config_id?: string | null
          created_at?: string
          created_by?: string | null
          current_bookings?: number
          date: string
          description?: string | null
          end_time: string
          id?: string
          is_available?: boolean
          is_blocked?: boolean | null
          is_default_slot?: boolean | null
          max_bookings?: number
          slot_type?: string | null
          start_time: string
          updated_at?: string
        }
        Update: {
          admin_id?: string | null
          config_id?: string | null
          created_at?: string
          created_by?: string | null
          current_bookings?: number
          date?: string
          description?: string | null
          end_time?: string
          id?: string
          is_available?: boolean
          is_blocked?: boolean | null
          is_default_slot?: boolean | null
          max_bookings?: number
          slot_type?: string | null
          start_time?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "admin_availability_slots_config_id_fkey"
            columns: ["config_id"]
            isOneToOne: false
            referencedRelation: "admin_visit_config"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_blocked_dates: {
        Row: {
          created_at: string | null
          created_by: string | null
          date: string
          id: string
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          date: string
          id?: string
          reason?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          date?: string
          id?: string
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_blocked_dates_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_communications: {
        Row: {
          admin_id: string
          created_at: string | null
          custom_message: string | null
          delivery_status: string | null
          id: string
          message_type: string
          response_received: boolean | null
          sent_at: string | null
          target_user_id: string
          template_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string | null
          custom_message?: string | null
          delivery_status?: string | null
          id?: string
          message_type: string
          response_received?: boolean | null
          sent_at?: string | null
          target_user_id: string
          template_id?: string | null
        }
        Update: {
          admin_id?: string
          created_at?: string | null
          custom_message?: string | null
          delivery_status?: string | null
          id?: string
          message_type?: string
          response_received?: boolean | null
          sent_at?: string | null
          target_user_id?: string
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_communications_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_communications_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_communications_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "nudge_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_match_interventions: {
        Row: {
          admin_id: string
          admin_match_score: number | null
          caregiver_id: string
          created_at: string | null
          family_user_id: string
          id: string
          intervention_type: string
          notes: string | null
          original_match_score: number | null
          reason: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          admin_match_score?: number | null
          caregiver_id: string
          created_at?: string | null
          family_user_id: string
          id?: string
          intervention_type: string
          notes?: string | null
          original_match_score?: number | null
          reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          admin_id?: string
          admin_match_score?: number | null
          caregiver_id?: string
          created_at?: string | null
          family_user_id?: string
          id?: string
          intervention_type?: string
          notes?: string | null
          original_match_score?: number | null
          reason?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_match_interventions_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_match_interventions_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "admin_match_interventions_family_user_id_fkey"
            columns: ["family_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_user_actions: {
        Row: {
          action_type: string
          admin_id: string
          created_at: string
          id: string
          metadata: NonNullable<Json>
          new_status: string | null
          previous_status: string | null
          reason: string | null
          target_user_id: string
        }
        ComputedFields: never
        Insert: {
          action_type: string
          admin_id: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          new_status?: string | null
          previous_status?: string | null
          reason?: string | null
          target_user_id: string
        }
        Update: {
          action_type?: string
          admin_id?: string
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          new_status?: string | null
          previous_status?: string | null
          reason?: string | null
          target_user_id?: string
        }
        Relationships: []
      }
      admin_visit_config: {
        Row: {
          advance_booking_days: number
          available_days: string[]
          created_at: string | null
          end_time: string
          id: string
          max_bookings_per_day: number
          start_time: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          advance_booking_days?: number
          available_days?: string[]
          created_at?: string | null
          end_time?: string
          id?: string
          max_bookings_per_day?: number
          start_time?: string
          updated_at?: string | null
        }
        Update: {
          advance_booking_days?: number
          available_days?: string[]
          created_at?: string | null
          end_time?: string
          id?: string
          max_bookings_per_day?: number
          start_time?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      analytics_aggregations: {
        Row: {
          aggregation_period: string
          breakdown: Json | null
          created_at: string | null
          id: string
          metric_name: string
          metric_type: string
          period_end: string
          period_start: string
          value: number | null
        }
        ComputedFields: never
        Insert: {
          aggregation_period: string
          breakdown?: Json | null
          created_at?: string | null
          id?: string
          metric_name: string
          metric_type: string
          period_end: string
          period_start: string
          value?: number | null
        }
        Update: {
          aggregation_period?: string
          breakdown?: Json | null
          created_at?: string | null
          id?: string
          metric_name?: string
          metric_type?: string
          period_end?: string
          period_start?: string
          value?: number | null
        }
        Relationships: []
      }
      assistant_nudges: {
        Row: {
          context: Json | null
          created_at: string
          id: string
          message: string
          sender: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          context?: Json | null
          created_at?: string
          id?: string
          message: string
          sender?: string
          status?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          context?: Json | null
          created_at?: string
          id?: string
          message?: string
          sender?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      automatic_assignments: {
        Row: {
          algorithm_version: string | null
          caregiver_id: string
          created_at: string | null
          family_user_id: string
          id: string
          is_active: boolean | null
          match_explanation: string | null
          match_score: number
          shift_compatibility_score: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          algorithm_version?: string | null
          caregiver_id: string
          created_at?: string | null
          family_user_id: string
          id?: string
          is_active?: boolean | null
          match_explanation?: string | null
          match_score: number
          shift_compatibility_score?: number | null
          updated_at?: string | null
        }
        Update: {
          algorithm_version?: string | null
          caregiver_id?: string
          created_at?: string | null
          family_user_id?: string
          id?: string
          is_active?: boolean | null
          match_explanation?: string | null
          match_score?: number
          shift_compatibility_score?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "automatic_assignments_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "automatic_assignments_family_user_id_fkey"
            columns: ["family_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      billable_service_items: {
        Row: {
          billing_type: string
          category: string
          created_at: string | null
          default_quantity: number | null
          description: string
          id: string
          is_active: boolean | null
          label: string
          sort_order: number | null
          unit_price: number | null
          visible_in_invoice: boolean | null
          visible_in_quote: boolean | null
          visible_in_unit_economics: boolean | null
        }
        ComputedFields: never
        Insert: {
          billing_type: string
          category: string
          created_at?: string | null
          default_quantity?: number | null
          description: string
          id?: string
          is_active?: boolean | null
          label: string
          sort_order?: number | null
          unit_price?: number | null
          visible_in_invoice?: boolean | null
          visible_in_quote?: boolean | null
          visible_in_unit_economics?: boolean | null
        }
        Update: {
          billing_type?: string
          category?: string
          created_at?: string | null
          default_quantity?: number | null
          description?: string
          id?: string
          is_active?: boolean | null
          label?: string
          sort_order?: number | null
          unit_price?: number | null
          visible_in_invoice?: boolean | null
          visible_in_quote?: boolean | null
          visible_in_unit_economics?: boolean | null
        }
        Relationships: []
      }
      blog_analytics_annotations: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          label: string
          occurred_on: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          label: string
          occurred_on: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          label?: string
          occurred_on?: string
        }
        Relationships: []
      }
      blog_audio: {
        Row: {
          audio_url: string
          char_count: number
          duration_seconds: number
          generated_at: string
          id: string
          narration_text: string | null
          post_id: string
          voice_id: string
          word_timings: Json | null
        }
        ComputedFields: never
        Insert: {
          audio_url: string
          char_count: number
          duration_seconds: number
          generated_at?: string
          id?: string
          narration_text?: string | null
          post_id: string
          voice_id?: string
          word_timings?: Json | null
        }
        Update: {
          audio_url?: string
          char_count?: number
          duration_seconds?: number
          generated_at?: string
          id?: string
          narration_text?: string | null
          post_id?: string
          voice_id?: string
          word_timings?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_audio_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_comments: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          author_email: string
          author_name: string
          body: string
          created_at: string
          id: string
          ip_hash: string | null
          post_slug: string
          status: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          author_email: string
          author_name: string
          body: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          post_slug: string
          status?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          author_email?: string
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          post_slug?: string
          status?: string
        }
        Relationships: []
      }
      blog_media_assets: {
        Row: {
          anchor_id: string | null
          created_at: string
          created_by: string | null
          height: number | null
          id: string
          mime_type: string | null
          post_id: string | null
          prompt: string | null
          public_url: string
          source: string
          storage_path: string | null
          tags: string[]
          updated_at: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          anchor_id?: string | null
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          post_id?: string | null
          prompt?: string | null
          public_url: string
          source?: string
          storage_path?: string | null
          tags?: string[]
          updated_at?: string
          width?: number | null
        }
        Update: {
          anchor_id?: string | null
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          post_id?: string | null
          prompt?: string | null
          public_url?: string
          source?: string
          storage_path?: string | null
          tags?: string[]
          updated_at?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_media_assets_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_media_rejections: {
        Row: {
          anchor_id: string | null
          asset_id: string | null
          created_at: string
          id: string
          post_id: string | null
          prompt: string | null
          public_url: string | null
          reason: string
          reason_category: string | null
          rejected_by: string | null
          source: string | null
          storage_path: string | null
          tags: string[] | null
        }
        ComputedFields: never
        Insert: {
          anchor_id?: string | null
          asset_id?: string | null
          created_at?: string
          id?: string
          post_id?: string | null
          prompt?: string | null
          public_url?: string | null
          reason: string
          reason_category?: string | null
          rejected_by?: string | null
          source?: string | null
          storage_path?: string | null
          tags?: string[] | null
        }
        Update: {
          anchor_id?: string | null
          asset_id?: string | null
          created_at?: string
          id?: string
          post_id?: string | null
          prompt?: string | null
          public_url?: string | null
          reason?: string
          reason_category?: string | null
          rejected_by?: string | null
          source?: string | null
          storage_path?: string | null
          tags?: string[] | null
        }
        Relationships: []
      }
      blog_post_reactions: {
        Row: {
          created_at: string
          id: string
          post_slug: string
          reaction_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_slug: string
          reaction_hash: string
        }
        Update: {
          created_at?: string
          id?: string
          post_slug?: string
          reaction_hash?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_avatar_url: string | null
          author_name: string
          author_role: string | null
          body: string
          category: string
          cover_image_url: string | null
          created_at: string
          cta_href: string | null
          cta_label: string | null
          description: string
          faqs: NonNullable<Json>
          id: string
          published_at: string | null
          reading_time: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_avatar_url?: string | null
          author_name?: string
          author_role?: string | null
          body: string
          category: string
          cover_image_url?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          description: string
          faqs?: NonNullable<Json>
          id?: string
          published_at?: string | null
          reading_time?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_avatar_url?: string | null
          author_name?: string
          author_role?: string | null
          body?: string
          category?: string
          cover_image_url?: string | null
          created_at?: string
          cta_href?: string | null
          cta_label?: string | null
          description?: string
          faqs?: NonNullable<Json>
          id?: string
          published_at?: string | null
          reading_time?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          calendar_id: string
          care_shift_id: string | null
          created_at: string | null
          etag: string | null
          google_event_id: string
          id: string
          last_synced: string | null
          sync_token: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          calendar_id: string
          care_shift_id?: string | null
          created_at?: string | null
          etag?: string | null
          google_event_id: string
          id?: string
          last_synced?: string | null
          sync_token?: string | null
          updated_at?: string | null
        }
        Update: {
          calendar_id?: string
          care_shift_id?: string | null
          created_at?: string | null
          etag?: string | null
          google_event_id?: string
          id?: string
          last_synced?: string | null
          sync_token?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_events_care_shift_id_fkey"
            columns: ["care_shift_id"]
            isOneToOne: false
            referencedRelation: "care_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      care_needs_family: {
        Row: {
          additional_notes: string | null
          assistance_bathing: boolean | null
          assistance_companionship: boolean | null
          assistance_dressing: boolean | null
          assistance_feeding: boolean | null
          assistance_medication: boolean | null
          assistance_mobility: boolean | null
          assistance_naps: boolean | null
          assistance_oral_care: boolean | null
          assistance_toileting: boolean | null
          care_location: string | null
          care_recipient_name: string | null
          checkin_preference: string | null
          chronic_illness_type: string | null
          cognitive_notes: string | null
          communication_method: string | null
          created_at: string | null
          cultural_preferences: string | null
          daily_report_required: boolean | null
          dementia_redirection: boolean | null
          diagnosed_conditions: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relationship: string | null
          emergency_plan: string | null
          equipment_use: boolean | null
          escort_to_appointments: boolean | null
          fall_monitoring: boolean | null
          fresh_air_walks: boolean | null
          gentle_engagement: boolean | null
          grocery_runs: boolean | null
          id: string
          known_allergies: string | null
          laundry_support: boolean | null
          meal_prep: boolean | null
          memory_reminders: boolean | null
          plan_type: string | null
          preferred_days: string[] | null
          preferred_time_end: string | null
          preferred_time_start: string | null
          primary_contact_name: string | null
          primary_contact_phone: string | null
          profile_id: string | null
          tidy_room: boolean | null
          triggers_soothing_techniques: string | null
          updated_at: string | null
          vitals_check: boolean | null
          wandering_prevention: boolean | null
          weekday_coverage: string | null
          weekend_coverage: string | null
          weekend_schedule_type: string | null
        }
        ComputedFields: never
        Insert: {
          additional_notes?: string | null
          assistance_bathing?: boolean | null
          assistance_companionship?: boolean | null
          assistance_dressing?: boolean | null
          assistance_feeding?: boolean | null
          assistance_medication?: boolean | null
          assistance_mobility?: boolean | null
          assistance_naps?: boolean | null
          assistance_oral_care?: boolean | null
          assistance_toileting?: boolean | null
          care_location?: string | null
          care_recipient_name?: string | null
          checkin_preference?: string | null
          chronic_illness_type?: string | null
          cognitive_notes?: string | null
          communication_method?: string | null
          created_at?: string | null
          cultural_preferences?: string | null
          daily_report_required?: boolean | null
          dementia_redirection?: boolean | null
          diagnosed_conditions?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          emergency_plan?: string | null
          equipment_use?: boolean | null
          escort_to_appointments?: boolean | null
          fall_monitoring?: boolean | null
          fresh_air_walks?: boolean | null
          gentle_engagement?: boolean | null
          grocery_runs?: boolean | null
          id?: string
          known_allergies?: string | null
          laundry_support?: boolean | null
          meal_prep?: boolean | null
          memory_reminders?: boolean | null
          plan_type?: string | null
          preferred_days?: string[] | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          primary_contact_name?: string | null
          primary_contact_phone?: string | null
          profile_id?: string | null
          tidy_room?: boolean | null
          triggers_soothing_techniques?: string | null
          updated_at?: string | null
          vitals_check?: boolean | null
          wandering_prevention?: boolean | null
          weekday_coverage?: string | null
          weekend_coverage?: string | null
          weekend_schedule_type?: string | null
        }
        Update: {
          additional_notes?: string | null
          assistance_bathing?: boolean | null
          assistance_companionship?: boolean | null
          assistance_dressing?: boolean | null
          assistance_feeding?: boolean | null
          assistance_medication?: boolean | null
          assistance_mobility?: boolean | null
          assistance_naps?: boolean | null
          assistance_oral_care?: boolean | null
          assistance_toileting?: boolean | null
          care_location?: string | null
          care_recipient_name?: string | null
          checkin_preference?: string | null
          chronic_illness_type?: string | null
          cognitive_notes?: string | null
          communication_method?: string | null
          created_at?: string | null
          cultural_preferences?: string | null
          daily_report_required?: boolean | null
          dementia_redirection?: boolean | null
          diagnosed_conditions?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          emergency_plan?: string | null
          equipment_use?: boolean | null
          escort_to_appointments?: boolean | null
          fall_monitoring?: boolean | null
          fresh_air_walks?: boolean | null
          gentle_engagement?: boolean | null
          grocery_runs?: boolean | null
          id?: string
          known_allergies?: string | null
          laundry_support?: boolean | null
          meal_prep?: boolean | null
          memory_reminders?: boolean | null
          plan_type?: string | null
          preferred_days?: string[] | null
          preferred_time_end?: string | null
          preferred_time_start?: string | null
          primary_contact_name?: string | null
          primary_contact_phone?: string | null
          profile_id?: string | null
          tidy_room?: boolean | null
          triggers_soothing_techniques?: string | null
          updated_at?: string | null
          vitals_check?: boolean | null
          wandering_prevention?: boolean | null
          weekday_coverage?: string | null
          weekend_coverage?: string | null
          weekend_schedule_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_needs_family_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      care_plan_edit_log: {
        Row: {
          care_plan_id: string
          created_at: string | null
          edit_summary: string
          edit_type: string
          edited_by: string
          editor_role: string
          id: string
        }
        ComputedFields: never
        Insert: {
          care_plan_id: string
          created_at?: string | null
          edit_summary: string
          edit_type: string
          edited_by: string
          editor_role: string
          id?: string
        }
        Update: {
          care_plan_id?: string
          created_at?: string | null
          edit_summary?: string
          edit_type?: string
          edited_by?: string
          editor_role?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "care_plan_edit_log_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      care_plan_service_selections: {
        Row: {
          approved_by_family: boolean | null
          care_plan_id: string
          created_at: string | null
          id: string
          notes: string | null
          override_price: number | null
          quantity: number | null
          selected: boolean | null
          service_item_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_by_family?: boolean | null
          care_plan_id: string
          created_at?: string | null
          id?: string
          notes?: string | null
          override_price?: number | null
          quantity?: number | null
          selected?: boolean | null
          service_item_id: string
          updated_at?: string | null
        }
        Update: {
          approved_by_family?: boolean | null
          care_plan_id?: string
          created_at?: string | null
          id?: string
          notes?: string | null
          override_price?: number | null
          quantity?: number | null
          selected?: boolean | null
          service_item_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_plan_service_selections_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_plan_service_selections_service_item_id_fkey"
            columns: ["service_item_id"]
            isOneToOne: false
            referencedRelation: "billable_service_items"
            referencedColumns: ["id"]
          },
        ]
      }
      care_plans: {
        Row: {
          created_at: string | null
          description: string | null
          family_id: string
          id: string
          metadata: Json | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          family_id: string
          id?: string
          metadata?: Json | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          family_id?: string
          id?: string
          metadata?: Json | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_plans_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      care_recipient_profiles: {
        Row: {
          birth_year: string
          career_fields: string[] | null
          caregiver_personality: string[] | null
          challenges: string[] | null
          created_at: string | null
          cultural_preferences: string | null
          daily_routines: string | null
          family_social_info: string | null
          full_name: string
          hobbies_interests: string[] | null
          id: string
          joyful_things: string | null
          last_updated: string | null
          life_story: string | null
          notable_events: string | null
          personality_traits: string[] | null
          sensitivities: string | null
          specific_requests: string | null
          unique_facts: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birth_year: string
          career_fields?: string[] | null
          caregiver_personality?: string[] | null
          challenges?: string[] | null
          created_at?: string | null
          cultural_preferences?: string | null
          daily_routines?: string | null
          family_social_info?: string | null
          full_name: string
          hobbies_interests?: string[] | null
          id?: string
          joyful_things?: string | null
          last_updated?: string | null
          life_story?: string | null
          notable_events?: string | null
          personality_traits?: string[] | null
          sensitivities?: string | null
          specific_requests?: string | null
          unique_facts?: string | null
          user_id: string
        }
        Update: {
          birth_year?: string
          career_fields?: string[] | null
          caregiver_personality?: string[] | null
          challenges?: string[] | null
          created_at?: string | null
          cultural_preferences?: string | null
          daily_routines?: string | null
          family_social_info?: string | null
          full_name?: string
          hobbies_interests?: string[] | null
          id?: string
          joyful_things?: string | null
          last_updated?: string | null
          life_story?: string | null
          notable_events?: string | null
          personality_traits?: string[] | null
          sensitivities?: string | null
          specific_requests?: string | null
          unique_facts?: string | null
          user_id?: string
        }
        Relationships: []
      }
      care_shifts: {
        Row: {
          care_plan_id: string | null
          caregiver_id: string | null
          created_at: string | null
          description: string | null
          end_time: string
          family_id: string
          google_calendar_event_id: string | null
          id: string
          location: string | null
          recurrence_rule: string | null
          recurring_pattern: string | null
          start_time: string
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          care_plan_id?: string | null
          caregiver_id?: string | null
          created_at?: string | null
          description?: string | null
          end_time: string
          family_id: string
          google_calendar_event_id?: string | null
          id?: string
          location?: string | null
          recurrence_rule?: string | null
          recurring_pattern?: string | null
          start_time: string
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          care_plan_id?: string | null
          caregiver_id?: string | null
          created_at?: string | null
          description?: string | null
          end_time?: string
          family_id?: string
          google_calendar_event_id?: string | null
          id?: string
          location?: string | null
          recurrence_rule?: string | null
          recurring_pattern?: string | null
          start_time?: string
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_shifts_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_shifts_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_shifts_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      care_supply_bundle_items: {
        Row: {
          bundle_id: string
          created_at: string
          default_quantity: number
          id: string
          item_id: string
        }
        ComputedFields: never
        Insert: {
          bundle_id: string
          created_at?: string
          default_quantity?: number
          id?: string
          item_id: string
        }
        Update: {
          bundle_id?: string
          created_at?: string
          default_quantity?: number
          id?: string
          item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "care_supply_bundle_items_bundle_id_fkey"
            columns: ["bundle_id"]
            isOneToOne: false
            referencedRelation: "care_supply_bundles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_supply_bundle_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "care_supply_items"
            referencedColumns: ["id"]
          },
        ]
      }
      care_supply_bundles: {
        Row: {
          category: string
          created_at: string
          description: string | null
          emoji: string | null
          id: string
          is_active: boolean
          name: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          is_active?: boolean
          name: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          emoji?: string | null
          id?: string
          is_active?: boolean
          name?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      care_supply_deliveries: {
        Row: {
          created_at: string
          delivered_at: string
          id: string
          marked_by: string | null
          notes: string | null
          subscription_id: string
          total_ttd: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivered_at?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          subscription_id: string
          total_ttd?: number
        }
        Update: {
          created_at?: string
          delivered_at?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          subscription_id?: string
          total_ttd?: number
        }
        Relationships: [
          {
            foreignKeyName: "care_supply_deliveries_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "care_supply_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      care_supply_items: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean
          name: string
          needs_pricing_review: boolean
          sort_order: number
          supplier_note: string | null
          unit_label: string
          unit_price_ttd: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name: string
          needs_pricing_review?: boolean
          sort_order?: number
          supplier_note?: string | null
          unit_label?: string
          unit_price_ttd?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean
          name?: string
          needs_pricing_review?: boolean
          sort_order?: number
          supplier_note?: string | null
          unit_label?: string
          unit_price_ttd?: number
          updated_at?: string
        }
        Relationships: []
      }
      care_supply_subscription_items: {
        Row: {
          created_at: string
          id: string
          item_id: string
          price_snapshot_ttd: number
          quantity: number
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          price_snapshot_ttd?: number
          quantity?: number
          subscription_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          price_snapshot_ttd?: number
          quantity?: number
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "care_supply_subscription_items_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "care_supply_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_supply_subscription_items_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "care_supply_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      care_supply_subscriptions: {
        Row: {
          cadence: Database["public"]["Enums"]["care_supply_cadence"]
          created_at: string
          created_by_admin: string | null
          delivery_day: string
          family_user_id: string
          id: string
          next_delivery_at: string | null
          notes: string | null
          status: Database["public"]["Enums"]["care_supply_subscription_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cadence?: Database["public"]["Enums"]["care_supply_cadence"]
          created_at?: string
          created_by_admin?: string | null
          delivery_day?: string
          family_user_id: string
          id?: string
          next_delivery_at?: string | null
          notes?: string | null
          status?: Database["public"]["Enums"]["care_supply_subscription_status"]
          updated_at?: string
        }
        Update: {
          cadence?: Database["public"]["Enums"]["care_supply_cadence"]
          created_at?: string
          created_by_admin?: string | null
          delivery_day?: string
          family_user_id?: string
          id?: string
          next_delivery_at?: string | null
          notes?: string | null
          status?: Database["public"]["Enums"]["care_supply_subscription_status"]
          updated_at?: string
        }
        Relationships: []
      }
      care_tasks: {
        Row: {
          assigned_to: string | null
          care_plan_id: string | null
          created_at: string | null
          description: string | null
          due_date: string | null
          id: string
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          care_plan_id?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          care_plan_id?: string | null
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_tasks_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      care_team_members: {
        Row: {
          care_plan_id: string | null
          caregiver_id: string
          created_at: string | null
          date_employed: string | null
          date_of_birth: string | null
          display_name: string | null
          family_id: string
          id: string
          is_nis_registered: boolean
          nis_number: string | null
          notes: string | null
          overtime_rate: number | null
          regular_rate: number | null
          role: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          care_plan_id?: string | null
          caregiver_id: string
          created_at?: string | null
          date_employed?: string | null
          date_of_birth?: string | null
          display_name?: string | null
          family_id: string
          id?: string
          is_nis_registered?: boolean
          nis_number?: string | null
          notes?: string | null
          overtime_rate?: number | null
          regular_rate?: number | null
          role?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          care_plan_id?: string | null
          caregiver_id?: string
          created_at?: string | null
          date_employed?: string | null
          date_of_birth?: string | null
          display_name?: string | null
          family_id?: string
          id?: string
          is_nis_registered?: boolean
          nis_number?: string | null
          notes?: string | null
          overtime_rate?: number | null
          regular_rate?: number | null
          role?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "care_team_members_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_team_members_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "care_team_members_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_assignments: {
        Row: {
          admin_override_score: number | null
          algorithm_version: string | null
          assigned_by_admin_id: string | null
          assignment_reason: string | null
          assignment_type: string
          care_plan_id: string | null
          caregiver_id: string
          created_at: string
          family_user_id: string
          id: string
          is_active: boolean
          match_explanation: string | null
          match_score: number
          notes: string | null
          priority_level: number | null
          shift_compatibility_score: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_override_score?: number | null
          algorithm_version?: string | null
          assigned_by_admin_id?: string | null
          assignment_reason?: string | null
          assignment_type: string
          care_plan_id?: string | null
          caregiver_id: string
          created_at?: string
          family_user_id: string
          id?: string
          is_active?: boolean
          match_explanation?: string | null
          match_score?: number
          notes?: string | null
          priority_level?: number | null
          shift_compatibility_score?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_override_score?: number | null
          algorithm_version?: string | null
          assigned_by_admin_id?: string | null
          assignment_reason?: string | null
          assignment_type?: string
          care_plan_id?: string | null
          caregiver_id?: string
          created_at?: string
          family_user_id?: string
          id?: string
          is_active?: boolean
          match_explanation?: string | null
          match_score?: number
          notes?: string | null
          priority_level?: number | null
          shift_compatibility_score?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      caregiver_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          is_tav_moderated: boolean
          is_user: boolean
          message_type: string
          sender: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_tav_moderated?: boolean
          is_user: boolean
          message_type?: string
          sender?: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_tav_moderated?: boolean
          is_user?: boolean
          message_type?: string
          sender?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "caregiver_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_chat_requests: {
        Row: {
          accepted_at: string | null
          caregiver_id: string
          created_at: string | null
          declined_at: string | null
          family_user_id: string
          id: string
          initial_message: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          caregiver_id: string
          created_at?: string | null
          declined_at?: string | null
          family_user_id: string
          id?: string
          initial_message: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          caregiver_id?: string
          created_at?: string | null
          declined_at?: string | null
          family_user_id?: string
          id?: string
          initial_message?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_caregiver_chat_requests_caregiver_id"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_chat_sessions: {
        Row: {
          caregiver_id: string
          created_at: string
          family_user_id: string
          id: string
          is_premium: boolean
          max_daily_messages: number
          messages_sent: number
          session_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caregiver_id: string
          created_at?: string
          family_user_id: string
          id?: string
          is_premium?: boolean
          max_daily_messages?: number
          messages_sent?: number
          session_date?: string
          updated_at?: string
        }
        Update: {
          caregiver_id?: string
          created_at?: string
          family_user_id?: string
          id?: string
          is_premium?: boolean
          max_daily_messages?: number
          messages_sent?: number
          session_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      caregiver_contact_trials: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          expires_at: string | null
          professional_id: string
          requested_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          expires_at?: string | null
          professional_id: string
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          expires_at?: string | null
          professional_id?: string
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_contact_trials_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_notifications: {
        Row: {
          caregiver_id: string
          created_at: string | null
          data: Json | null
          id: string
          is_read: boolean | null
          message: string
          notification_type: string
          read_at: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          caregiver_id: string
          created_at?: string | null
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message: string
          notification_type?: string
          read_at?: string | null
          title: string
        }
        Update: {
          caregiver_id?: string
          created_at?: string | null
          data?: Json | null
          id?: string
          is_read?: boolean | null
          message?: string
          notification_type?: string
          read_at?: string | null
          title?: string
        }
        Relationships: []
      }
      caregiver_open_profile: {
        Row: {
          admin_notes: string | null
          created_at: string
          id: string
          paid_at: string | null
          payment_reference: string | null
          professional_id: string
          status: string
          unlocked_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          paid_at?: string | null
          payment_reference?: string | null
          professional_id: string
          status?: string
          unlocked_by?: string | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          id?: string
          paid_at?: string | null
          payment_reference?: string | null
          professional_id?: string
          status?: string
          unlocked_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_open_profile_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_spotlight: {
        Row: {
          caregiver_id: string
          created_at: string
          created_by: string | null
          description: string | null
          display_order: number
          end_date: string | null
          featured_image_url: string | null
          headline: string
          id: string
          is_active: boolean
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caregiver_id: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          end_date?: string | null
          featured_image_url?: string | null
          headline: string
          id?: string
          is_active?: boolean
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          caregiver_id?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          display_order?: number
          end_date?: string | null
          featured_image_url?: string | null
          headline?: string
          id?: string
          is_active?: boolean
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_spotlight_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "caregiver_spotlight_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_testimonials: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          care_period_end: string | null
          care_period_start: string | null
          caregiver_id: string
          content: string
          created_at: string
          family_id: string | null
          family_name: string
          family_relationship: string | null
          id: string
          is_approved: boolean
          is_verified: boolean
          rating: number | null
          source: string | null
          updated_at: string
          whatsapp_conversation_id: string | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          care_period_end?: string | null
          care_period_start?: string | null
          caregiver_id: string
          content: string
          created_at?: string
          family_id?: string | null
          family_name: string
          family_relationship?: string | null
          id?: string
          is_approved?: boolean
          is_verified?: boolean
          rating?: number | null
          source?: string | null
          updated_at?: string
          whatsapp_conversation_id?: string | null
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          care_period_end?: string | null
          care_period_start?: string | null
          caregiver_id?: string
          content?: string
          created_at?: string
          family_id?: string | null
          family_name?: string
          family_relationship?: string | null
          id?: string
          is_approved?: boolean
          is_verified?: boolean
          rating?: number | null
          source?: string | null
          updated_at?: string
          whatsapp_conversation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_testimonials_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "caregiver_testimonials_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "caregiver_testimonials_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      caregiver_work_areas: {
        Row: {
          allowed_areas: string[] | null
          created_at: string
          excluded_areas: string[]
          professional_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          allowed_areas?: string[] | null
          created_at?: string
          excluded_areas?: string[]
          professional_id: string
          updated_at?: string
        }
        Update: {
          allowed_areas?: string[] | null
          created_at?: string
          excluded_areas?: string[]
          professional_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "caregiver_work_areas_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_conversation_flows: {
        Row: {
          created_at: string | null
          current_stage: string
          id: string
          session_id: string
          stage_data: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_stage?: string
          id?: string
          session_id: string
          stage_data?: Json | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_stage?: string
          id?: string
          session_id?: string
          stage_data?: Json | null
          updated_at?: string | null
        }
        Relationships: []
      }
      chat_prompt_templates: {
        Row: {
          category: string
          context_requirements: Json | null
          created_at: string | null
          id: string
          is_active: boolean | null
          order_index: number | null
          prompt_text: string
          stage: string
        }
        ComputedFields: never
        Insert: {
          category: string
          context_requirements?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          order_index?: number | null
          prompt_text: string
          stage: string
        }
        Update: {
          category?: string
          context_requirements?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          order_index?: number | null
          prompt_text?: string
          stage?: string
        }
        Relationships: []
      }
      chatbot_conversations: {
        Row: {
          care_needs: Json | null
          contact_info: Json | null
          conversation_data: NonNullable<Json>
          converted_to_registration: boolean | null
          created_at: string
          handoff_requested: boolean | null
          id: string
          lead_score: number | null
          qualification_status: string | null
          session_id: string
          updated_at: string
          user_id: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          care_needs?: Json | null
          contact_info?: Json | null
          conversation_data?: NonNullable<Json>
          converted_to_registration?: boolean | null
          created_at?: string
          handoff_requested?: boolean | null
          id?: string
          lead_score?: number | null
          qualification_status?: string | null
          session_id: string
          updated_at?: string
          user_id?: string | null
          user_role?: string | null
        }
        Update: {
          care_needs?: Json | null
          contact_info?: Json | null
          conversation_data?: NonNullable<Json>
          converted_to_registration?: boolean | null
          created_at?: string
          handoff_requested?: boolean | null
          id?: string
          lead_score?: number | null
          qualification_status?: string | null
          session_id?: string
          updated_at?: string
          user_id?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      chatbot_messages: {
        Row: {
          context_data: Json | null
          conversation_id: string | null
          id: string
          message: string
          message_type: string | null
          sender_type: string
          timestamp: string
        }
        ComputedFields: never
        Insert: {
          context_data?: Json | null
          conversation_id?: string | null
          id?: string
          message: string
          message_type?: string | null
          sender_type: string
          timestamp?: string
        }
        Update: {
          context_data?: Json | null
          conversation_id?: string | null
          id?: string
          message?: string
          message_type?: string | null
          sender_type?: string
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "chatbot_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chatbot_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_progress: {
        Row: {
          created_at: string | null
          current_section: string
          form_data: Json | null
          id: string
          last_question_id: string | null
          registration_prefilled: boolean | null
          responses_complete: boolean | null
          role: string
          section_status: Database["public"]["Enums"]["section_status"] | null
          session_id: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_section: string
          form_data?: Json | null
          id?: string
          last_question_id?: string | null
          registration_prefilled?: boolean | null
          responses_complete?: boolean | null
          role: string
          section_status?: Database["public"]["Enums"]["section_status"] | null
          session_id: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          current_section?: string
          form_data?: Json | null
          id?: string
          last_question_id?: string | null
          registration_prefilled?: boolean | null
          responses_complete?: boolean | null
          role?: string
          section_status?: Database["public"]["Enums"]["section_status"] | null
          session_id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      chatbot_responses: {
        Row: {
          created_at: string | null
          id: string
          question_id: string
          response: Json | null
          role: string
          section: string
          session_id: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          question_id: string
          response?: Json | null
          role: string
          section: string
          session_id: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          question_id?: string
          response?: Json | null
          role?: string
          section?: string
          session_id?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      cta_engagement_tracking: {
        Row: {
          action_type: string
          additional_data: Json | null
          created_at: string | null
          feature_name: string
          id: string
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          additional_data?: Json | null
          created_at?: string | null
          feature_name?: string
          id?: string
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          additional_data?: Json | null
          created_at?: string | null
          feature_name?: string
          id?: string
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      customer_health_scores: {
        Row: {
          churn_risk_level: string | null
          created_at: string | null
          engagement_score: number
          id: string
          key_insights: string[] | null
          last_calculated_at: string
          next_review_at: string | null
          overall_score: number
          recommended_actions: string[] | null
          satisfaction_score: number
          support_score: number
          trend_direction: string | null
          updated_at: string | null
          usage_score: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          churn_risk_level?: string | null
          created_at?: string | null
          engagement_score: number
          id?: string
          key_insights?: string[] | null
          last_calculated_at?: string
          next_review_at?: string | null
          overall_score: number
          recommended_actions?: string[] | null
          satisfaction_score: number
          support_score: number
          trend_direction?: string | null
          updated_at?: string | null
          usage_score: number
          user_id?: string | null
        }
        Update: {
          churn_risk_level?: string | null
          created_at?: string | null
          engagement_score?: number
          id?: string
          key_insights?: string[] | null
          last_calculated_at?: string
          next_review_at?: string | null
          overall_score?: number
          recommended_actions?: string[] | null
          satisfaction_score?: number
          support_score?: number
          trend_direction?: string | null
          updated_at?: string | null
          usage_score?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "customer_health_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_care_log_feedback: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          author_role: string
          comment: string
          created_at: string | null
          family_id: string
          id: string
          log_id: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          author_role?: string
          comment: string
          created_at?: string | null
          family_id: string
          id?: string
          log_id: string
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          author_role?: string
          comment?: string
          created_at?: string | null
          family_id?: string
          id?: string
          log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_care_log_feedback_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_care_log_feedback_log_id_fkey"
            columns: ["log_id"]
            isOneToOne: false
            referencedRelation: "daily_care_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_care_logs: {
        Row: {
          care_plan_id: string | null
          checklist_data: NonNullable<Json>
          client_name: string | null
          created_at: string | null
          family_id: string | null
          id: string
          last_activity_at: string | null
          notes: string | null
          professional_id: string
          shift_date: string
          shift_type: string | null
          started_at: string | null
          time_in: string | null
          time_out: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          care_plan_id?: string | null
          checklist_data?: NonNullable<Json>
          client_name?: string | null
          created_at?: string | null
          family_id?: string | null
          id?: string
          last_activity_at?: string | null
          notes?: string | null
          professional_id: string
          shift_date?: string
          shift_type?: string | null
          started_at?: string | null
          time_in?: string | null
          time_out?: string | null
          updated_at?: string | null
        }
        Update: {
          care_plan_id?: string | null
          checklist_data?: NonNullable<Json>
          client_name?: string | null
          created_at?: string | null
          family_id?: string | null
          id?: string
          last_activity_at?: string | null
          notes?: string | null
          professional_id?: string
          shift_date?: string
          shift_type?: string | null
          started_at?: string | null
          time_in?: string | null
          time_out?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_care_logs_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_care_logs_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employer_settings: {
        Row: {
          address: string | null
          created_at: string
          employer_registration_number: string | null
          family_id: string
          id: string
          phone: string | null
          service_centre_code: string | null
          trade_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          employer_registration_number?: string | null
          family_id: string
          id?: string
          phone?: string | null
          service_centre_code?: string | null
          trade_name?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          employer_registration_number?: string | null
          family_id?: string
          id?: string
          phone?: string | null
          service_centre_code?: string | null
          trade_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employer_settings_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_caregiver_review_stages: {
        Row: {
          caregiver_id: string
          confirmed_at: string | null
          created_at: string
          family_id: string
          id: string
          ready_to_engage: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caregiver_id: string
          confirmed_at?: string | null
          created_at?: string
          family_id: string
          id?: string
          ready_to_engage?: boolean
          updated_at?: string
        }
        Update: {
          caregiver_id?: string
          confirmed_at?: string | null
          created_at?: string
          family_id?: string
          id?: string
          ready_to_engage?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_caregiver_review_stages_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "family_caregiver_review_stages_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_chat_messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_tav_moderated: boolean
          is_user: boolean
          message_type: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_tav_moderated?: boolean
          is_user: boolean
          message_type?: string
          session_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_tav_moderated?: boolean
          is_user?: boolean
          message_type?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "family_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      family_chat_requests: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          declined_at: string | null
          family_user_id: string
          id: string
          initial_message: string
          professional_id: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          declined_at?: string | null
          family_user_id: string
          id?: string
          initial_message: string
          professional_id: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          declined_at?: string | null
          family_user_id?: string
          id?: string
          initial_message?: string
          professional_id?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      family_chat_sessions: {
        Row: {
          created_at: string | null
          family_user_id: string
          id: string
          is_premium: boolean
          max_daily_messages: number
          messages_sent: number
          professional_id: string
          session_date: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          family_user_id: string
          id?: string
          is_premium?: boolean
          max_daily_messages?: number
          messages_sent?: number
          professional_id: string
          session_date?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          family_user_id?: string
          id?: string
          is_premium?: boolean
          max_daily_messages?: number
          messages_sent?: number
          professional_id?: string
          session_date?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      family_contact_trials: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          expires_at: string | null
          family_id: string
          requested_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          expires_at?: string | null
          family_id: string
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          expires_at?: string | null
          family_id?: string
          requested_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_contact_trials_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_layer_access: {
        Row: {
          admin_notes: string | null
          created_at: string
          family_id: string
          id: string
          layer: string
          paid_at: string | null
          payment_reference: string | null
          status: string
          unlocked_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          family_id: string
          id?: string
          layer: string
          paid_at?: string | null
          payment_reference?: string | null
          status?: string
          unlocked_by?: string | null
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          family_id?: string
          id?: string
          layer?: string
          paid_at?: string | null
          payment_reference?: string | null
          status?: string
          unlocked_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_layer_access_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_payment_records: {
        Row: {
          care_plan_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          family_user_id: string
          id: string
          is_milestone: boolean
          line_items: NonNullable<Json>
          notes: string | null
          paid_date: string
          period_end: string | null
          period_start: string | null
          receipt_id: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          care_plan_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          family_user_id: string
          id?: string
          is_milestone?: boolean
          line_items?: NonNullable<Json>
          notes?: string | null
          paid_date: string
          period_end?: string | null
          period_start?: string | null
          receipt_id?: string | null
          total_amount: number
          updated_at?: string
        }
        Update: {
          care_plan_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          family_user_id?: string
          id?: string
          is_milestone?: boolean
          line_items?: NonNullable<Json>
          notes?: string | null
          paid_date?: string
          period_end?: string | null
          period_start?: string | null
          receipt_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_payment_records_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      family_readiness_history: {
        Row: {
          created_at: string
          dimension: string
          id: string
          new_value: string | null
          notes: string | null
          previous_value: string | null
          profile_id: string
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dimension: string
          id?: string
          new_value?: string | null
          notes?: string | null
          previous_value?: string | null
          profile_id: string
          source?: string
        }
        Update: {
          created_at?: string
          dimension?: string
          id?: string
          new_value?: string | null
          notes?: string | null
          previous_value?: string | null
          profile_id?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_readiness_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      family_understanding_checkpoints: {
        Row: {
          checkpoint_key: string
          context: Json | null
          created_at: string
          id: string
          profile_id: string
          resolved_at: string | null
          response: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checkpoint_key: string
          context?: Json | null
          created_at?: string
          id?: string
          profile_id: string
          resolved_at?: string | null
          response?: string | null
          updated_at?: string
        }
        Update: {
          checkpoint_key?: string
          context?: Json | null
          created_at?: string
          id?: string
          profile_id?: string
          resolved_at?: string | null
          response?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "family_understanding_checkpoints_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_interest_tracking: {
        Row: {
          action_type: string | null
          additional_info: Json | null
          clicked_at: string | null
          feature_name: string
          id: string
          source_page: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string | null
          additional_info?: Json | null
          clicked_at?: string | null
          feature_name: string
          id?: string
          source_page?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string | null
          additional_info?: Json | null
          clicked_at?: string | null
          feature_name?: string
          id?: string
          source_page?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      feature_upvotes: {
        Row: {
          feature_id: string
          id: string
          upvoted_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          feature_id: string
          id?: string
          upvoted_at?: string | null
          user_id?: string | null
        }
        Update: {
          feature_id?: string
          id?: string
          upvoted_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_upvotes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_votes: {
        Row: {
          created_at: string
          feature_id: string | null
          feedback: string | null
          id: string
          user_email: string
          user_id: string | null
          user_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feature_id?: string | null
          feedback?: string | null
          id?: string
          user_email: string
          user_id?: string | null
          user_type: string
        }
        Update: {
          created_at?: string
          feature_id?: string | null
          feedback?: string | null
          id?: string
          user_email?: string
          user_id?: string | null
          user_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "feature_votes_feature_id_fkey"
            columns: ["feature_id"]
            isOneToOne: false
            referencedRelation: "features"
            referencedColumns: ["id"]
          },
        ]
      }
      features: {
        Row: {
          created_at: string
          description: string
          id: string
          status: Database["public"]["Enums"]["feature_status"] | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          status?: Database["public"]["Enums"]["feature_status"] | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          status?: Database["public"]["Enums"]["feature_status"] | null
          title?: string
        }
        Relationships: []
      }
      feedback_sentiment_history: {
        Row: {
          analysis_model: string | null
          analyzed_at: string
          confidence_score: number | null
          created_at: string | null
          emotions: Json | null
          feedback_id: string | null
          id: string
          keywords: string[] | null
          sentiment_label: string
          sentiment_score: number
        }
        ComputedFields: never
        Insert: {
          analysis_model?: string | null
          analyzed_at?: string
          confidence_score?: number | null
          created_at?: string | null
          emotions?: Json | null
          feedback_id?: string | null
          id?: string
          keywords?: string[] | null
          sentiment_label: string
          sentiment_score: number
        }
        Update: {
          analysis_model?: string | null
          analyzed_at?: string
          confidence_score?: number | null
          created_at?: string | null
          emotions?: Json | null
          feedback_id?: string | null
          id?: string
          keywords?: string[] | null
          sentiment_label?: string
          sentiment_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "feedback_sentiment_history_feedback_id_fkey"
            columns: ["feedback_id"]
            isOneToOne: false
            referencedRelation: "user_feedback"
            referencedColumns: ["id"]
          },
        ]
      }
      first_visit_plans: {
        Row: {
          caregiver_id: string
          caregiver_note: string | null
          checklist: NonNullable<Json>
          created_at: string
          duration_hours: number
          family_id: string
          family_notes: string | null
          id: string
          outcome: string | null
          start_time: string
          status: string
          updated_at: string
          visit_date: string
          visit_type: string
        }
        ComputedFields: never
        Insert: {
          caregiver_id: string
          caregiver_note?: string | null
          checklist?: NonNullable<Json>
          created_at?: string
          duration_hours?: number
          family_id: string
          family_notes?: string | null
          id?: string
          outcome?: string | null
          start_time: string
          status?: string
          updated_at?: string
          visit_date: string
          visit_type?: string
        }
        Update: {
          caregiver_id?: string
          caregiver_note?: string | null
          checklist?: NonNullable<Json>
          created_at?: string
          duration_hours?: number
          family_id?: string
          family_notes?: string | null
          id?: string
          outcome?: string | null
          start_time?: string
          status?: string
          updated_at?: string
          visit_date?: string
          visit_type?: string
        }
        Relationships: []
      }
      flyer_locations: {
        Row: {
          address: string | null
          business_name: string
          category: string
          code: string
          contact_name: string | null
          contact_phone: string | null
          created_at: string | null
          flyers_count: number | null
          id: string
          is_active: boolean | null
          notes: string | null
          placed_date: string | null
          updated_at: string | null
          variant: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          business_name: string
          category: string
          code: string
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          flyers_count?: number | null
          id?: string
          is_active?: boolean | null
          notes?: string | null
          placed_date?: string | null
          updated_at?: string | null
          variant?: string | null
        }
        Update: {
          address?: string | null
          business_name?: string
          category?: string
          code?: string
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string | null
          flyers_count?: number | null
          id?: string
          is_active?: boolean | null
          notes?: string | null
          placed_date?: string | null
          updated_at?: string | null
          variant?: string | null
        }
        Relationships: []
      }
      goal_completions: {
        Row: {
          additional_data: Json | null
          completed_at: string
          conversion_path: string[] | null
          created_at: string | null
          goal_name: string
          goal_type: string
          id: string
          session_id: string
          time_to_complete_seconds: number | null
          user_id: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          additional_data?: Json | null
          completed_at?: string
          conversion_path?: string[] | null
          created_at?: string | null
          goal_name: string
          goal_type: string
          id?: string
          session_id: string
          time_to_complete_seconds?: number | null
          user_id?: string | null
          value?: number | null
        }
        Update: {
          additional_data?: Json | null
          completed_at?: string
          conversion_path?: string[] | null
          created_at?: string | null
          goal_name?: string
          goal_type?: string
          id?: string
          session_id?: string
          time_to_complete_seconds?: number | null
          user_id?: string | null
          value?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "goal_completions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      grocery_items: {
        Row: {
          brand: string | null
          category: string
          created_at: string | null
          description: string | null
          estimated_price: number | null
          grocery_list_id: string
          id: string
          is_completed: boolean | null
          item_name: string
          notes: string | null
          preferred_store: string | null
          priority: number | null
          quantity: string | null
          size_weight: string | null
          store_section: string | null
          substitutes: string | null
          updated_at: string | null
          urgency_level: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          category: string
          created_at?: string | null
          description?: string | null
          estimated_price?: number | null
          grocery_list_id: string
          id?: string
          is_completed?: boolean | null
          item_name: string
          notes?: string | null
          preferred_store?: string | null
          priority?: number | null
          quantity?: string | null
          size_weight?: string | null
          store_section?: string | null
          substitutes?: string | null
          updated_at?: string | null
          urgency_level?: string | null
        }
        Update: {
          brand?: string | null
          category?: string
          created_at?: string | null
          description?: string | null
          estimated_price?: number | null
          grocery_list_id?: string
          id?: string
          is_completed?: boolean | null
          item_name?: string
          notes?: string | null
          preferred_store?: string | null
          priority?: number | null
          quantity?: string | null
          size_weight?: string | null
          store_section?: string | null
          substitutes?: string | null
          updated_at?: string | null
          urgency_level?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "grocery_items_grocery_list_id_fkey"
            columns: ["grocery_list_id"]
            isOneToOne: false
            referencedRelation: "grocery_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      grocery_lists: {
        Row: {
          care_plan_id: string
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_active: boolean | null
          is_template: boolean | null
          name: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          care_plan_id: string
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_template?: boolean | null
          name: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          care_plan_id?: string
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_template?: boolean | null
          name?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "grocery_lists_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      grocery_shares: {
        Row: {
          can_edit: boolean | null
          created_at: string | null
          expires_at: string | null
          grocery_list_id: string
          id: string
          share_token: string
          shared_by: string
        }
        ComputedFields: never
        Insert: {
          can_edit?: boolean | null
          created_at?: string | null
          expires_at?: string | null
          grocery_list_id: string
          id?: string
          share_token: string
          shared_by: string
        }
        Update: {
          can_edit?: boolean | null
          created_at?: string | null
          expires_at?: string | null
          grocery_list_id?: string
          id?: string
          share_token?: string
          shared_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "grocery_shares_grocery_list_id_fkey"
            columns: ["grocery_list_id"]
            isOneToOne: false
            referencedRelation: "grocery_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      guardrail_breach_log: {
        Row: {
          banned_term: string | null
          excerpt: string
          id: string
          post_id: string
          preferred_term: string | null
          resolved: boolean
          resolved_at: string | null
          rule_id: string | null
          rule_type: string
          scanned_at: string
          severity: string
        }
        ComputedFields: never
        Insert: {
          banned_term?: string | null
          excerpt: string
          id?: string
          post_id: string
          preferred_term?: string | null
          resolved?: boolean
          resolved_at?: string | null
          rule_id?: string | null
          rule_type: string
          scanned_at?: string
          severity: string
        }
        Update: {
          banned_term?: string | null
          excerpt?: string
          id?: string
          post_id?: string
          preferred_term?: string | null
          resolved?: boolean
          resolved_at?: string | null
          rule_id?: string | null
          rule_type?: string
          scanned_at?: string
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "guardrail_breach_log_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "guardrail_breach_log_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "language_guardrails"
            referencedColumns: ["id"]
          },
        ]
      }
      guardrail_proposals: {
        Row: {
          accepted_rule_id: string | null
          banned_term: string | null
          body: string | null
          created_at: string
          created_by: string | null
          id: string
          preferred_term: string | null
          rationale: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          rule_type: string
          scope: string
          severity: string
          source_feedback: string
          status: string
        }
        ComputedFields: never
        Insert: {
          accepted_rule_id?: string | null
          banned_term?: string | null
          body?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          preferred_term?: string | null
          rationale?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rule_type: string
          scope?: string
          severity?: string
          source_feedback: string
          status?: string
        }
        Update: {
          accepted_rule_id?: string | null
          banned_term?: string | null
          body?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          preferred_term?: string | null
          rationale?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          rule_type?: string
          scope?: string
          severity?: string
          source_feedback?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "guardrail_proposals_accepted_rule_id_fkey"
            columns: ["accepted_rule_id"]
            isOneToOne: false
            referencedRelation: "language_guardrails"
            referencedColumns: ["id"]
          },
        ]
      }
      hero_videos: {
        Row: {
          created_at: string | null
          description: string | null
          display_order: number | null
          duration_seconds: number | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          is_active: boolean | null
          mime_type: string | null
          thumbnail_path: string | null
          title: string
          updated_at: string | null
          upload_status: string | null
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration_seconds?: number | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          is_active?: boolean | null
          mime_type?: string | null
          thumbnail_path?: string | null
          title: string
          updated_at?: string | null
          upload_status?: string | null
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          display_order?: number | null
          duration_seconds?: number | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          is_active?: boolean | null
          mime_type?: string | null
          thumbnail_path?: string | null
          title?: string
          updated_at?: string | null
          upload_status?: string | null
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hero_videos_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      holidays: {
        Row: {
          created_at: string | null
          date: string
          id: string
          name: string
          pay_multiplier: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          name: string
          pay_multiplier?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          name?: string
          pay_multiplier?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      job_opportunities: {
        Row: {
          details: string | null
          id: string
          location: string
          match_percentage: number | null
          posted_at: string | null
          salary: string | null
          source_name: string | null
          source_url: string | null
          tags: string[] | null
          title: string
          type: string
          urgency: string | null
        }
        ComputedFields: never
        Insert: {
          details?: string | null
          id?: string
          location: string
          match_percentage?: number | null
          posted_at?: string | null
          salary?: string | null
          source_name?: string | null
          source_url?: string | null
          tags?: string[] | null
          title: string
          type: string
          urgency?: string | null
        }
        Update: {
          details?: string | null
          id?: string
          location?: string
          match_percentage?: number | null
          posted_at?: string | null
          salary?: string | null
          source_name?: string | null
          source_url?: string | null
          tags?: string[] | null
          title?: string
          type?: string
          urgency?: string | null
        }
        Relationships: []
      }
      journey_analytics: {
        Row: {
          action_type: string
          additional_data: Json | null
          completion_time_seconds: number | null
          created_at: string | null
          id: string
          journey_step_id: string
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          additional_data?: Json | null
          completion_time_seconds?: number | null
          created_at?: string | null
          id?: string
          journey_step_id: string
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          action_type?: string
          additional_data?: Json | null
          completion_time_seconds?: number | null
          created_at?: string | null
          id?: string
          journey_step_id?: string
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journey_analytics_journey_step_id_fkey"
            columns: ["journey_step_id"]
            isOneToOne: false
            referencedRelation: "journey_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_step_content: {
        Row: {
          content: string
          content_type: string
          created_at: string | null
          display_order: number | null
          id: string
          is_visible: boolean | null
          journey_step_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          content_type: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_visible?: boolean | null
          journey_step_id: string
          updated_at?: string | null
        }
        Update: {
          content?: string
          content_type?: string
          created_at?: string | null
          display_order?: number | null
          id?: string
          is_visible?: boolean | null
          journey_step_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journey_step_content_journey_step_id_fkey"
            columns: ["journey_step_id"]
            isOneToOne: false
            referencedRelation: "journey_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      journey_step_paths: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          is_recommended: boolean | null
          path_color: string | null
          path_description: string | null
          path_name: string
          step_ids: NonNullable<Json>
          updated_at: string | null
          user_role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_recommended?: boolean | null
          path_color?: string | null
          path_description?: string | null
          path_name: string
          step_ids: NonNullable<Json>
          updated_at?: string | null
          user_role: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_recommended?: boolean | null
          path_color?: string | null
          path_description?: string | null
          path_name?: string
          step_ids?: NonNullable<Json>
          updated_at?: string | null
          user_role?: string
        }
        Relationships: []
      }
      journey_steps: {
        Row: {
          category: string
          created_at: string | null
          created_by: string | null
          description: string
          detailed_explanation: string | null
          icon_name: string | null
          id: string
          is_active: boolean | null
          is_optional: boolean | null
          link_path: string | null
          order_index: number
          prerequisites: Json | null
          step_number: number
          time_estimate_minutes: number | null
          title: string
          tooltip_content: string | null
          updated_at: string | null
          user_role: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          created_by?: string | null
          description: string
          detailed_explanation?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          is_optional?: boolean | null
          link_path?: string | null
          order_index: number
          prerequisites?: Json | null
          step_number: number
          time_estimate_minutes?: number | null
          title: string
          tooltip_content?: string | null
          updated_at?: string | null
          user_role: string
        }
        Update: {
          category?: string
          created_at?: string | null
          created_by?: string | null
          description?: string
          detailed_explanation?: string | null
          icon_name?: string | null
          id?: string
          is_active?: boolean | null
          is_optional?: boolean | null
          link_path?: string | null
          order_index?: number
          prerequisites?: Json | null
          step_number?: number
          time_estimate_minutes?: number | null
          title?: string
          tooltip_content?: string | null
          updated_at?: string | null
          user_role?: string
        }
        Relationships: []
      }
      language_guardrails: {
        Row: {
          banned_term: string | null
          body: string
          created_at: string
          created_by: string | null
          display_order: number
          id: string
          is_active: boolean
          preferred_term: string | null
          rule_type: string
          scope: string
          severity: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          banned_term?: string | null
          body: string
          created_at?: string
          created_by?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          preferred_term?: string | null
          rule_type: string
          scope?: string
          severity?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          banned_term?: string | null
          body?: string
          created_at?: string
          created_by?: string | null
          display_order?: number
          id?: string
          is_active?: boolean
          preferred_term?: string | null
          rule_type?: string
          scope?: string
          severity?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      language_guardrails_audit: {
        Row: {
          action: string
          after: Json | null
          before: Json | null
          changed_at: string
          changed_by: string | null
          guardrail_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          after?: Json | null
          before?: Json | null
          changed_at?: string
          changed_by?: string | null
          guardrail_id?: string | null
          id?: string
        }
        Update: {
          action?: string
          after?: Json | null
          before?: Json | null
          changed_at?: string
          changed_by?: string | null
          guardrail_id?: string | null
          id?: string
        }
        Relationships: []
      }
      lesson_content_blocks: {
        Row: {
          content: string
          content_type: Database["public"]["Enums"]["content_type"]
          created_at: string | null
          id: string
          lesson_id: string | null
          order_index: number
        }
        ComputedFields: never
        Insert: {
          content: string
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          id?: string
          lesson_id?: string | null
          order_index: number
        }
        Update: {
          content?: string
          content_type?: Database["public"]["Enums"]["content_type"]
          created_at?: string | null
          id?: string
          lesson_id?: string | null
          order_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "lesson_content_blocks_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: false
            referencedRelation: "module_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      manual_caregiver_assignments: {
        Row: {
          assigned_by_admin_id: string
          assignment_reason: string | null
          caregiver_id: string
          created_at: string | null
          family_user_id: string
          id: string
          is_active: boolean | null
          match_score: number | null
          updated_at: string | null
          visit_booking_id: string | null
          visit_scheduled: boolean | null
        }
        ComputedFields: never
        Insert: {
          assigned_by_admin_id: string
          assignment_reason?: string | null
          caregiver_id: string
          created_at?: string | null
          family_user_id: string
          id?: string
          is_active?: boolean | null
          match_score?: number | null
          updated_at?: string | null
          visit_booking_id?: string | null
          visit_scheduled?: boolean | null
        }
        Update: {
          assigned_by_admin_id?: string
          assignment_reason?: string | null
          caregiver_id?: string
          created_at?: string | null
          family_user_id?: string
          id?: string
          is_active?: boolean | null
          match_score?: number | null
          updated_at?: string | null
          visit_booking_id?: string | null
          visit_scheduled?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "manual_caregiver_assignments_assigned_by_admin_id_fkey"
            columns: ["assigned_by_admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manual_caregiver_assignments_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manual_caregiver_assignments_family_user_id_fkey"
            columns: ["family_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "manual_caregiver_assignments_visit_booking_id_fkey"
            columns: ["visit_booking_id"]
            isOneToOne: false
            referencedRelation: "visit_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      match_milestones: {
        Row: {
          created_at: string
          id: string
          milestone: string
          note: string | null
          other_id: string | null
          recorded_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          milestone: string
          note?: string | null
          other_id?: string | null
          recorded_by?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          milestone?: string
          note?: string | null
          other_id?: string | null
          recorded_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      match_recalculation_log: {
        Row: {
          assignments_created: number | null
          assignments_removed: number | null
          caregiver_id: string
          created_at: string | null
          error_message: string | null
          id: string
          processed_at: string | null
          recalculation_type: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          assignments_created?: number | null
          assignments_removed?: number | null
          caregiver_id: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          processed_at?: string | null
          recalculation_type: string
          status?: string | null
        }
        Update: {
          assignments_created?: number | null
          assignments_removed?: number | null
          caregiver_id?: string
          created_at?: string | null
          error_message?: string | null
          id?: string
          processed_at?: string | null
          recalculation_type?: string
          status?: string | null
        }
        Relationships: []
      }
      meal_plan_items: {
        Row: {
          created_at: string
          id: string
          meal_plan_id: string
          meal_type: string
          notes: string | null
          recipe_id: string
          scheduled_for: string
          serving_size: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meal_plan_id: string
          meal_type: string
          notes?: string | null
          recipe_id: string
          scheduled_for: string
          serving_size?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          meal_plan_id?: string
          meal_type?: string
          notes?: string | null
          recipe_id?: string
          scheduled_for?: string
          serving_size?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "meal_plan_items_meal_plan_id_fkey"
            columns: ["meal_plan_id"]
            isOneToOne: false
            referencedRelation: "meal_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meal_plan_items_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      meal_plans: {
        Row: {
          care_plan_id: string
          created_at: string
          end_date: string
          id: string
          start_date: string
          title: string
        }
        ComputedFields: never
        Insert: {
          care_plan_id: string
          created_at?: string
          end_date: string
          id?: string
          start_date: string
          title: string
        }
        Update: {
          care_plan_id?: string
          created_at?: string
          end_date?: string
          id?: string
          start_date?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "meal_plans_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      medication_administrations: {
        Row: {
          administered_at: string
          administered_by: string | null
          administered_by_role: string | null
          conflict_detected: boolean | null
          conflict_resolution_method: string | null
          conflict_resolved_at: string | null
          created_at: string | null
          id: string
          medication_id: string
          notes: string | null
          original_administration_id: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          administered_at: string
          administered_by?: string | null
          administered_by_role?: string | null
          conflict_detected?: boolean | null
          conflict_resolution_method?: string | null
          conflict_resolved_at?: string | null
          created_at?: string | null
          id?: string
          medication_id: string
          notes?: string | null
          original_administration_id?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          administered_at?: string
          administered_by?: string | null
          administered_by_role?: string | null
          conflict_detected?: boolean | null
          conflict_resolution_method?: string | null
          conflict_resolved_at?: string | null
          created_at?: string | null
          id?: string
          medication_id?: string
          notes?: string | null
          original_administration_id?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medication_administrations_administered_by_fkey"
            columns: ["administered_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administrations_medication_id_fkey"
            columns: ["medication_id"]
            isOneToOne: false
            referencedRelation: "medications"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medication_administrations_original_administration_id_fkey"
            columns: ["original_administration_id"]
            isOneToOne: false
            referencedRelation: "medication_administrations"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          care_plan_id: string
          created_at: string | null
          dosage: string | null
          id: string
          instructions: string | null
          medication_type: string | null
          name: string
          prescription_terms: string | null
          schedule: Json | null
          special_instructions: string | null
          term_definitions: Json | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          care_plan_id: string
          created_at?: string | null
          dosage?: string | null
          id?: string
          instructions?: string | null
          medication_type?: string | null
          name: string
          prescription_terms?: string | null
          schedule?: Json | null
          special_instructions?: string | null
          term_definitions?: Json | null
          updated_at?: string | null
        }
        Update: {
          care_plan_id?: string
          created_at?: string | null
          dosage?: string | null
          id?: string
          instructions?: string | null
          medication_type?: string | null
          name?: string
          prescription_terms?: string | null
          schedule?: Json | null
          special_instructions?: string | null
          term_definitions?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medications_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      message_board_posts: {
        Row: {
          author: string
          author_initial: string
          care_needs: string[] | null
          details: string | null
          id: string
          location: string
          specialties: string[] | null
          time_posted: string | null
          title: string
          type: string
          urgency: string | null
        }
        ComputedFields: never
        Insert: {
          author: string
          author_initial: string
          care_needs?: string[] | null
          details?: string | null
          id?: string
          location: string
          specialties?: string[] | null
          time_posted?: string | null
          title: string
          type: string
          urgency?: string | null
        }
        Update: {
          author?: string
          author_initial?: string
          care_needs?: string[] | null
          details?: string | null
          id?: string
          location?: string
          specialties?: string[] | null
          time_posted?: string | null
          title?: string
          type?: string
          urgency?: string | null
        }
        Relationships: []
      }
      module_lessons: {
        Row: {
          content: string
          created_at: string | null
          id: string
          module_id: string | null
          order_index: number
          title: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          module_id?: string | null
          order_index: number
          title: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          module_id?: string | null
          order_index?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "module_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      nudge_templates: {
        Row: {
          created_at: string | null
          id: string
          message_template: string
          message_type: string
          name: string
          role: string
          stage: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message_template: string
          message_type: string
          name: string
          role: string
          stage: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message_template?: string
          message_type?: string
          name?: string
          role?: string
          stage?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      onboarding_checklists: {
        Row: {
          checked_items: Json | null
          family_id: string
          id: string
          notes: Json | null
          started_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          checked_items?: Json | null
          family_id: string
          id?: string
          notes?: Json | null
          started_at?: string | null
          updated_at?: string | null
        }
        Update: {
          checked_items?: Json | null
          family_id?: string
          id?: string
          notes?: Json | null
          started_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_checklists_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          id: string
          metadata: Json | null
          provider: string
          provider_subscription_id: string | null
          provider_transaction_id: string | null
          status: string
          subscription_id: string | null
          transaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          provider?: string
          provider_subscription_id?: string | null
          provider_transaction_id?: string | null
          status?: string
          subscription_id?: string | null
          transaction_type?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          id?: string
          metadata?: Json | null
          provider?: string
          provider_subscription_id?: string | null
          provider_transaction_id?: string | null
          status?: string
          subscription_id?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_transactions_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "user_subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payroll_entries: {
        Row: {
          bank_transfer_date: string | null
          bank_transfer_notes: string | null
          bank_transfer_ref: string | null
          care_plan_id: string
          care_team_member_id: string
          created_at: string | null
          employee_contribution: number | null
          employer_contribution: number | null
          entered_at: string | null
          expense_total: number | null
          gross_pay: number | null
          holiday_hours: number | null
          holiday_rate: number | null
          id: string
          net_pay_after_nis: number | null
          nis_applicable: boolean | null
          nis_class: string | null
          nis_response: Json | null
          overtime_hours: number | null
          overtime_rate: number | null
          pay_period_end: string | null
          pay_period_start: string | null
          payment_date: string | null
          payment_status: string | null
          regular_hours: number
          regular_rate: number
          total_amount: number
          updated_at: string | null
          work_log_id: string
        }
        ComputedFields: never
        Insert: {
          bank_transfer_date?: string | null
          bank_transfer_notes?: string | null
          bank_transfer_ref?: string | null
          care_plan_id: string
          care_team_member_id: string
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          entered_at?: string | null
          expense_total?: number | null
          gross_pay?: number | null
          holiday_hours?: number | null
          holiday_rate?: number | null
          id?: string
          net_pay_after_nis?: number | null
          nis_applicable?: boolean | null
          nis_class?: string | null
          nis_response?: Json | null
          overtime_hours?: number | null
          overtime_rate?: number | null
          pay_period_end?: string | null
          pay_period_start?: string | null
          payment_date?: string | null
          payment_status?: string | null
          regular_hours: number
          regular_rate: number
          total_amount: number
          updated_at?: string | null
          work_log_id: string
        }
        Update: {
          bank_transfer_date?: string | null
          bank_transfer_notes?: string | null
          bank_transfer_ref?: string | null
          care_plan_id?: string
          care_team_member_id?: string
          created_at?: string | null
          employee_contribution?: number | null
          employer_contribution?: number | null
          entered_at?: string | null
          expense_total?: number | null
          gross_pay?: number | null
          holiday_hours?: number | null
          holiday_rate?: number | null
          id?: string
          net_pay_after_nis?: number | null
          nis_applicable?: boolean | null
          nis_class?: string | null
          nis_response?: Json | null
          overtime_hours?: number | null
          overtime_rate?: number | null
          pay_period_end?: string | null
          pay_period_start?: string | null
          payment_date?: string | null
          payment_status?: string | null
          regular_hours?: number
          regular_rate?: number
          total_amount?: number
          updated_at?: string | null
          work_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payroll_entries_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_care_team_member_id_fkey"
            columns: ["care_team_member_id"]
            isOneToOne: false
            referencedRelation: "care_team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payroll_entries_work_log_id_fkey"
            columns: ["work_log_id"]
            isOneToOne: false
            referencedRelation: "work_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      prepped_meal_orders: {
        Row: {
          created_at: string
          delivery_date: string
          id: string
          quantity: number
          recipe_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_date: string
          id?: string
          quantity: number
          recipe_id: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_date?: string
          id?: string
          quantity?: number
          recipe_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prepped_meal_orders_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      pricing_catalog: {
        Row: {
          category: string
          code: string
          created_at: string
          description: string | null
          display_name: string
          id: string
          is_active: boolean
          notes: string | null
          price_max: number | null
          price_min: number | null
          sort_order: number
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          code: string
          created_at?: string
          description?: string | null
          display_name: string
          id?: string
          is_active?: boolean
          notes?: string | null
          price_max?: number | null
          price_min?: number | null
          sort_order?: number
          unit?: string
          updated_at?: string
        }
        Update: {
          category?: string
          code?: string
          created_at?: string
          description?: string | null
          display_name?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          price_max?: number | null
          price_min?: number | null
          sort_order?: number
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      professional_documents: {
        Row: {
          created_at: string
          document_subtype: string | null
          document_type: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          updated_at: string
          user_id: string
          verification_status: string | null
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          document_subtype?: string | null
          document_type?: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          updated_at?: string
          user_id: string
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          created_at?: string
          document_subtype?: string | null
          document_type?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          updated_at?: string
          user_id?: string
          verification_status?: string | null
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: []
      }
      professional_locations: {
        Row: {
          address: string | null
          city: string | null
          country: string | null
          created_at: string | null
          id: string
          latitude: number
          longitude: number
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          latitude: number
          longitude: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address?: string | null
          city?: string | null
          country?: string | null
          created_at?: string | null
          id?: string
          latitude?: number
          longitude?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      professional_onboarding_checklists: {
        Row: {
          checked_items: Json | null
          family_id: string | null
          id: string
          notes: Json | null
          professional_id: string
          started_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          checked_items?: Json | null
          family_id?: string | null
          id?: string
          notes?: Json | null
          professional_id: string
          started_at?: string | null
          updated_at?: string | null
        }
        Update: {
          checked_items?: Json | null
          family_id?: string | null
          id?: string
          notes?: Json | null
          professional_id?: string
          started_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "professional_onboarding_checklists_family_id_fkey"
            columns: ["family_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professional_onboarding_checklists_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      professional_references: {
        Row: {
          created_at: string
          id: string
          professional_id: string
          reference_email: string | null
          reference_name: string
          reference_notes: string | null
          reference_phone: string | null
          reference_relationship: string
          status: string
          updated_at: string
          verified_at: string | null
          verified_by: string | null
          years_known: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          professional_id: string
          reference_email?: string | null
          reference_name: string
          reference_notes?: string | null
          reference_phone?: string | null
          reference_relationship: string
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          years_known?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          professional_id?: string
          reference_email?: string | null
          reference_name?: string
          reference_notes?: string | null
          reference_phone?: string | null
          reference_relationship?: string
          status?: string
          updated_at?: string
          verified_at?: string | null
          verified_by?: string | null
          years_known?: string | null
        }
        Relationships: []
      }
      professional_screening: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string | null
          id: string
          interviewer_name: string | null
          notes: string | null
          professional_id: string
          rating: number | null
          recommendation: string | null
          scheduled_at: string | null
          screening_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          interviewer_name?: string | null
          notes?: string | null
          professional_id: string
          rating?: number | null
          recommendation?: string | null
          scheduled_at?: string | null
          screening_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          interviewer_name?: string | null
          notes?: string | null
          professional_id?: string
          rating?: number | null
          recommendation?: string | null
          scheduled_at?: string | null
          screening_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_status: string
          account_status_changed_at: string | null
          account_status_changed_by: string | null
          account_status_reason: string | null
          additional_notes: string | null
          additional_professional_notes: string | null
          address: string | null
          admin_scheduling_requested_at: string | null
          administers_medication: boolean | null
          availability: string[] | null
          available_for_matching: boolean
          avatar_url: string | null
          background_check: boolean | null
          background_check_proof_url: string | null
          background_check_status: string | null
          bio: string | null
          budget_preferences: string | null
          care_journey_stage: string | null
          care_recipient_name: string | null
          care_schedule: string | null
          care_services: string[] | null
          care_types: string[] | null
          care_urgency: Database["public"]["Enums"]["care_urgency"] | null
          caregiver_preferences: string | null
          caregiver_type: string | null
          caregiving_areas: string[] | null
          caregiving_experience: string | null
          certification_proof_url: string | null
          certifications: string[] | null
          client_stage: number | null
          client_stage_assessed_at: string | null
          client_stage_quiz_responses: Json | null
          communication_channels: string[] | null
          community_motivation: string | null
          community_roles: string[] | null
          commute_mode: string | null
          consent_social_at: string | null
          contribution_interests: string[] | null
          created_at: string | null
          custom_availability_alerts: string | null
          custom_schedule: string | null
          drivers_license: boolean | null
          email_verification_sent_at: string | null
          email_verified: boolean | null
          emergency_contact: string | null
          enable_community_notifications: boolean | null
          enable_job_alerts: boolean | null
          expected_rate: string | null
          family_consent_social: boolean
          family_readiness_profile: Json | null
          first_name: string | null
          full_name: string | null
          handles_medical_equipment: boolean | null
          has_liability_insurance: boolean | null
          heard_about_other: string | null
          heard_about_sources: string[] | null
          hourly_rate: string | null
          id: string
          improvement_ideas: string | null
          information_capacity: string | null
          involvement_preferences: string[] | null
          job_matching_criteria: string[] | null
          job_notification_method: string | null
          journey_stage_updated_at: string | null
          languages: string[] | null
          last_login_at: string | null
          last_name: string | null
          legally_authorized: boolean | null
          license_number: string | null
          list_in_community_directory: boolean | null
          list_in_directory: boolean | null
          location: string | null
          manual_match_assigned: boolean | null
          matching_requirements: string | null
          medical_conditions_experience: string[] | null
          onboarding_progress: Json | null
          onboarding_stage: string | null
          other_certification: string | null
          other_medical_condition: string | null
          other_special_needs: string | null
          own_transportation: boolean | null
          payment_methods: string[] | null
          phone_number: string | null
          preferred_contact_method: string | null
          preferred_visit_type: string | null
          preferred_work_locations: string | null
          professional_consent_social: boolean
          professional_type: string | null
          provides_housekeeping: boolean | null
          provides_transportation: boolean | null
          ready_for_admin_scheduling: boolean | null
          reel_ref: string | null
          registration_skipped: boolean | null
          relationship: string | null
          role: Database["public"]["Enums"]["user_role"]
          screening_cleared: boolean | null
          special_needs: string[] | null
          specialized_care: string[] | null
          tech_interests: string[] | null
          updated_at: string | null
          verification_badge_earned_at: string | null
          video_available: boolean | null
          visit_notes: string | null
          visit_payment_reference: string | null
          visit_payment_status: string | null
          visit_scheduled_date: string | null
          visit_scheduling_status: string | null
          website: string | null
          whatsapp_linked_at: string | null
          whatsapp_phone: string | null
          whatsapp_verified: boolean | null
          why_choose_caregiving: string | null
          work_type: string | null
          years_of_experience: string | null
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          account_status_changed_at?: string | null
          account_status_changed_by?: string | null
          account_status_reason?: string | null
          additional_notes?: string | null
          additional_professional_notes?: string | null
          address?: string | null
          admin_scheduling_requested_at?: string | null
          administers_medication?: boolean | null
          availability?: string[] | null
          available_for_matching?: boolean
          avatar_url?: string | null
          background_check?: boolean | null
          background_check_proof_url?: string | null
          background_check_status?: string | null
          bio?: string | null
          budget_preferences?: string | null
          care_journey_stage?: string | null
          care_recipient_name?: string | null
          care_schedule?: string | null
          care_services?: string[] | null
          care_types?: string[] | null
          care_urgency?: Database["public"]["Enums"]["care_urgency"] | null
          caregiver_preferences?: string | null
          caregiver_type?: string | null
          caregiving_areas?: string[] | null
          caregiving_experience?: string | null
          certification_proof_url?: string | null
          certifications?: string[] | null
          client_stage?: number | null
          client_stage_assessed_at?: string | null
          client_stage_quiz_responses?: Json | null
          communication_channels?: string[] | null
          community_motivation?: string | null
          community_roles?: string[] | null
          commute_mode?: string | null
          consent_social_at?: string | null
          contribution_interests?: string[] | null
          created_at?: string | null
          custom_availability_alerts?: string | null
          custom_schedule?: string | null
          drivers_license?: boolean | null
          email_verification_sent_at?: string | null
          email_verified?: boolean | null
          emergency_contact?: string | null
          enable_community_notifications?: boolean | null
          enable_job_alerts?: boolean | null
          expected_rate?: string | null
          family_consent_social?: boolean
          family_readiness_profile?: Json | null
          first_name?: string | null
          full_name?: string | null
          handles_medical_equipment?: boolean | null
          has_liability_insurance?: boolean | null
          heard_about_other?: string | null
          heard_about_sources?: string[] | null
          hourly_rate?: string | null
          id: string
          improvement_ideas?: string | null
          information_capacity?: string | null
          involvement_preferences?: string[] | null
          job_matching_criteria?: string[] | null
          job_notification_method?: string | null
          journey_stage_updated_at?: string | null
          languages?: string[] | null
          last_login_at?: string | null
          last_name?: string | null
          legally_authorized?: boolean | null
          license_number?: string | null
          list_in_community_directory?: boolean | null
          list_in_directory?: boolean | null
          location?: string | null
          manual_match_assigned?: boolean | null
          matching_requirements?: string | null
          medical_conditions_experience?: string[] | null
          onboarding_progress?: Json | null
          onboarding_stage?: string | null
          other_certification?: string | null
          other_medical_condition?: string | null
          other_special_needs?: string | null
          own_transportation?: boolean | null
          payment_methods?: string[] | null
          phone_number?: string | null
          preferred_contact_method?: string | null
          preferred_visit_type?: string | null
          preferred_work_locations?: string | null
          professional_consent_social?: boolean
          professional_type?: string | null
          provides_housekeeping?: boolean | null
          provides_transportation?: boolean | null
          ready_for_admin_scheduling?: boolean | null
          reel_ref?: string | null
          registration_skipped?: boolean | null
          relationship?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          screening_cleared?: boolean | null
          special_needs?: string[] | null
          specialized_care?: string[] | null
          tech_interests?: string[] | null
          updated_at?: string | null
          verification_badge_earned_at?: string | null
          video_available?: boolean | null
          visit_notes?: string | null
          visit_payment_reference?: string | null
          visit_payment_status?: string | null
          visit_scheduled_date?: string | null
          visit_scheduling_status?: string | null
          website?: string | null
          whatsapp_linked_at?: string | null
          whatsapp_phone?: string | null
          whatsapp_verified?: boolean | null
          why_choose_caregiving?: string | null
          work_type?: string | null
          years_of_experience?: string | null
        }
        Update: {
          account_status?: string
          account_status_changed_at?: string | null
          account_status_changed_by?: string | null
          account_status_reason?: string | null
          additional_notes?: string | null
          additional_professional_notes?: string | null
          address?: string | null
          admin_scheduling_requested_at?: string | null
          administers_medication?: boolean | null
          availability?: string[] | null
          available_for_matching?: boolean
          avatar_url?: string | null
          background_check?: boolean | null
          background_check_proof_url?: string | null
          background_check_status?: string | null
          bio?: string | null
          budget_preferences?: string | null
          care_journey_stage?: string | null
          care_recipient_name?: string | null
          care_schedule?: string | null
          care_services?: string[] | null
          care_types?: string[] | null
          care_urgency?: Database["public"]["Enums"]["care_urgency"] | null
          caregiver_preferences?: string | null
          caregiver_type?: string | null
          caregiving_areas?: string[] | null
          caregiving_experience?: string | null
          certification_proof_url?: string | null
          certifications?: string[] | null
          client_stage?: number | null
          client_stage_assessed_at?: string | null
          client_stage_quiz_responses?: Json | null
          communication_channels?: string[] | null
          community_motivation?: string | null
          community_roles?: string[] | null
          commute_mode?: string | null
          consent_social_at?: string | null
          contribution_interests?: string[] | null
          created_at?: string | null
          custom_availability_alerts?: string | null
          custom_schedule?: string | null
          drivers_license?: boolean | null
          email_verification_sent_at?: string | null
          email_verified?: boolean | null
          emergency_contact?: string | null
          enable_community_notifications?: boolean | null
          enable_job_alerts?: boolean | null
          expected_rate?: string | null
          family_consent_social?: boolean
          family_readiness_profile?: Json | null
          first_name?: string | null
          full_name?: string | null
          handles_medical_equipment?: boolean | null
          has_liability_insurance?: boolean | null
          heard_about_other?: string | null
          heard_about_sources?: string[] | null
          hourly_rate?: string | null
          id?: string
          improvement_ideas?: string | null
          information_capacity?: string | null
          involvement_preferences?: string[] | null
          job_matching_criteria?: string[] | null
          job_notification_method?: string | null
          journey_stage_updated_at?: string | null
          languages?: string[] | null
          last_login_at?: string | null
          last_name?: string | null
          legally_authorized?: boolean | null
          license_number?: string | null
          list_in_community_directory?: boolean | null
          list_in_directory?: boolean | null
          location?: string | null
          manual_match_assigned?: boolean | null
          matching_requirements?: string | null
          medical_conditions_experience?: string[] | null
          onboarding_progress?: Json | null
          onboarding_stage?: string | null
          other_certification?: string | null
          other_medical_condition?: string | null
          other_special_needs?: string | null
          own_transportation?: boolean | null
          payment_methods?: string[] | null
          phone_number?: string | null
          preferred_contact_method?: string | null
          preferred_visit_type?: string | null
          preferred_work_locations?: string | null
          professional_consent_social?: boolean
          professional_type?: string | null
          provides_housekeeping?: boolean | null
          provides_transportation?: boolean | null
          ready_for_admin_scheduling?: boolean | null
          reel_ref?: string | null
          registration_skipped?: boolean | null
          relationship?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          screening_cleared?: boolean | null
          special_needs?: string[] | null
          specialized_care?: string[] | null
          tech_interests?: string[] | null
          updated_at?: string | null
          verification_badge_earned_at?: string | null
          video_available?: boolean | null
          visit_notes?: string | null
          visit_payment_reference?: string | null
          visit_payment_status?: string | null
          visit_scheduled_date?: string | null
          visit_scheduling_status?: string | null
          website?: string | null
          whatsapp_linked_at?: string | null
          whatsapp_phone?: string | null
          whatsapp_verified?: boolean | null
          why_choose_caregiving?: string | null
          work_type?: string | null
          years_of_experience?: string | null
        }
        Relationships: []
      }
      quarterly_action_items: {
        Row: {
          category: string
          completed_at: string | null
          completion_notes: string | null
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          owner: string | null
          quarter: string
          sort_order: number
          status: string
          target_date: string | null
          title: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          category?: string
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          owner?: string | null
          quarter: string
          sort_order?: number
          status?: string
          target_date?: string | null
          title: string
          updated_at?: string
          year: number
        }
        Update: {
          category?: string
          completed_at?: string | null
          completion_notes?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          owner?: string | null
          quarter?: string
          sort_order?: number
          status?: string
          target_date?: string | null
          title?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      quiz_leads: {
        Row: {
          client_stage: number
          contact_method: string
          converted_user_id: string | null
          created_at: string
          email: string | null
          id: string
          name: string
          quiz_responses: NonNullable<Json>
          reflection: string | null
          source_path: string | null
          updated_at: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          client_stage: number
          contact_method: string
          converted_user_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name: string
          quiz_responses?: NonNullable<Json>
          reflection?: string | null
          source_path?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Update: {
          client_stage?: number
          contact_method?: string
          converted_user_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string
          quiz_responses?: NonNullable<Json>
          reflection?: string | null
          source_path?: string | null
          updated_at?: string
          whatsapp_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_leads_converted_user_id_fkey"
            columns: ["converted_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          id: string
          ingredients: NonNullable<Json>
          instructions: string[] | null
          nutrition_info: Json | null
          preparation_time: number | null
          servings: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          ingredients?: NonNullable<Json>
          instructions?: string[] | null
          nutrition_info?: Json | null
          preparation_time?: number | null
          servings?: number | null
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          ingredients?: NonNullable<Json>
          instructions?: string[] | null
          nutrition_info?: Json | null
          preparation_time?: number | null
          servings?: number | null
          title?: string
        }
        Relationships: []
      }
      reel_exports: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_primary: boolean
          preset: string
          request_ref: string
          spec: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_primary?: boolean
          preset: string
          request_ref: string
          spec: NonNullable<Json>
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_primary?: boolean
          preset?: string
          request_ref?: string
          spec?: NonNullable<Json>
        }
        Relationships: []
      }
      reel_photo_library: {
        Row: {
          created_at: string
          focus_y: number
          id: string
          scene_id: string
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          focus_y?: number
          id?: string
          scene_id: string
          url: string
        }
        Update: {
          created_at?: string
          focus_y?: number
          id?: string
          scene_id?: string
          url?: string
        }
        Relationships: []
      }
      reel_voice_presets: {
        Row: {
          caption_story: string
          created_at: string
          created_by: string
          id: string
          name: string
          script: string
          updated_at: string
          voice_duration: number | null
          voice_path: string | null
        }
        ComputedFields: never
        Insert: {
          caption_story?: string
          created_at?: string
          created_by: string
          id?: string
          name: string
          script?: string
          updated_at?: string
          voice_duration?: number | null
          voice_path?: string | null
        }
        Update: {
          caption_story?: string
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          script?: string
          updated_at?: string
          voice_duration?: number | null
          voice_path?: string | null
        }
        Relationships: []
      }
      registration_progress: {
        Row: {
          care_type: string[] | null
          completed_step_count: number | null
          completed_steps: NonNullable<Json>
          created_at: string
          current_step: string
          device_info: Json | null
          email: string | null
          id: string
          last_active_at: string
          referral_source: string | null
          registration_data: NonNullable<Json>
          session_id: string | null
          status: Database["public"]["Enums"]["registration_status"]
          total_steps: number | null
          updated_at: string
          urgency: Database["public"]["Enums"]["care_urgency"] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          care_type?: string[] | null
          completed_step_count?: number | null
          completed_steps?: NonNullable<Json>
          created_at?: string
          current_step?: string
          device_info?: Json | null
          email?: string | null
          id?: string
          last_active_at?: string
          referral_source?: string | null
          registration_data?: NonNullable<Json>
          session_id?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          total_steps?: number | null
          updated_at?: string
          urgency?: Database["public"]["Enums"]["care_urgency"] | null
          user_id?: string | null
        }
        Update: {
          care_type?: string[] | null
          completed_step_count?: number | null
          completed_steps?: NonNullable<Json>
          created_at?: string
          current_step?: string
          device_info?: Json | null
          email?: string | null
          id?: string
          last_active_at?: string
          referral_source?: string | null
          registration_data?: NonNullable<Json>
          session_id?: string | null
          status?: Database["public"]["Enums"]["registration_status"]
          total_steps?: number | null
          updated_at?: string
          urgency?: Database["public"]["Enums"]["care_urgency"] | null
          user_id?: string | null
        }
        Relationships: []
      }
      screening_answer_edits: {
        Row: {
          edited_at: string
          id: string
          new_text: string
          previous_text: string | null
          professional_id: string
          question: string | null
          question_index: number
          session_id: string
        }
        ComputedFields: never
        Insert: {
          edited_at?: string
          id?: string
          new_text: string
          previous_text?: string | null
          professional_id: string
          question?: string | null
          question_index: number
          session_id: string
        }
        Update: {
          edited_at?: string
          id?: string
          new_text?: string
          previous_text?: string | null
          professional_id?: string
          question?: string | null
          question_index?: number
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_answer_edits_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "screening_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      screening_question_templates: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          questions: NonNullable<Json>
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          questions?: NonNullable<Json>
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          questions?: NonNullable<Json>
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      screening_sessions: {
        Row: {
          access_token: string
          ai_recommendation: string | null
          ai_summary: string | null
          assigned_to: string | null
          candidate_name: string
          created_at: string
          id: string
          professional_id: string
          responses: NonNullable<Json>
          status: string
          template_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          ai_recommendation?: string | null
          ai_summary?: string | null
          assigned_to?: string | null
          candidate_name: string
          created_at?: string
          id?: string
          professional_id: string
          responses?: NonNullable<Json>
          status?: string
          template_id?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string
          ai_recommendation?: string | null
          ai_summary?: string | null
          assigned_to?: string | null
          candidate_name?: string
          created_at?: string
          id?: string
          professional_id?: string
          responses?: NonNullable<Json>
          status?: string
          template_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "screening_sessions_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_sessions_professional_id_fkey"
            columns: ["professional_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "screening_sessions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "screening_question_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      session_analytics: {
        Row: {
          bounce_rate: number | null
          browser: string | null
          created_at: string | null
          device_type: string | null
          duration_seconds: number | null
          ended_at: string | null
          exit_page: string | null
          goal_completions: number | null
          id: string
          interactions_count: number | null
          page_views: number | null
          referrer: string | null
          session_data: Json | null
          session_id: string
          started_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bounce_rate?: number | null
          browser?: string | null
          created_at?: string | null
          device_type?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          exit_page?: string | null
          goal_completions?: number | null
          id?: string
          interactions_count?: number | null
          page_views?: number | null
          referrer?: string | null
          session_data?: Json | null
          session_id: string
          started_at?: string
          user_id?: string | null
        }
        Update: {
          bounce_rate?: number | null
          browser?: string | null
          created_at?: string | null
          device_type?: string | null
          duration_seconds?: number | null
          ended_at?: string | null
          exit_page?: string | null
          goal_completions?: number | null
          id?: string
          interactions_count?: number | null
          page_views?: number | null
          referrer?: string | null
          session_data?: Json | null
          session_id?: string
          started_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "session_analytics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_coverage_claims: {
        Row: {
          claimed_at: string
          claiming_caregiver_id: string
          coverage_request_id: string
          created_at: string
          family_confirmed_at: string | null
          family_confirmed_by: string | null
          id: string
          status: Database["public"]["Enums"]["coverage_claim_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          claiming_caregiver_id: string
          coverage_request_id: string
          created_at?: string
          family_confirmed_at?: string | null
          family_confirmed_by?: string | null
          id?: string
          status?: Database["public"]["Enums"]["coverage_claim_status"]
          updated_at?: string
        }
        Update: {
          claimed_at?: string
          claiming_caregiver_id?: string
          coverage_request_id?: string
          created_at?: string
          family_confirmed_at?: string | null
          family_confirmed_by?: string | null
          id?: string
          status?: Database["public"]["Enums"]["coverage_claim_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_coverage_claims_claiming_caregiver_id_fkey"
            columns: ["claiming_caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_coverage_claims_coverage_request_id_fkey"
            columns: ["coverage_request_id"]
            isOneToOne: false
            referencedRelation: "shift_coverage_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_coverage_claims_family_confirmed_by_fkey"
            columns: ["family_confirmed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_coverage_requests: {
        Row: {
          created_at: string
          expires_at: string
          family_response_at: string | null
          family_response_by: string | null
          id: string
          reason: string
          request_message: string | null
          requested_at: string
          requesting_caregiver_id: string
          shift_id: string
          status: Database["public"]["Enums"]["coverage_request_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          family_response_at?: string | null
          family_response_by?: string | null
          id?: string
          reason: string
          request_message?: string | null
          requested_at?: string
          requesting_caregiver_id: string
          shift_id: string
          status?: Database["public"]["Enums"]["coverage_request_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          family_response_at?: string | null
          family_response_by?: string | null
          id?: string
          reason?: string
          request_message?: string | null
          requested_at?: string
          requesting_caregiver_id?: string
          shift_id?: string
          status?: Database["public"]["Enums"]["coverage_request_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "shift_coverage_requests_family_response_by_fkey"
            columns: ["family_response_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_coverage_requests_requesting_caregiver_id_fkey"
            columns: ["requesting_caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_coverage_requests_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "care_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      shift_notifications: {
        Row: {
          coverage_request_id: string | null
          created_at: string
          delivery_status: Database["public"]["Enums"]["delivery_status"]
          id: string
          message_content: string | null
          notification_type: Database["public"]["Enums"]["shift_notification_type"]
          sent_at: string
          sent_to: string
          shift_id: string | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          coverage_request_id?: string | null
          created_at?: string
          delivery_status?: Database["public"]["Enums"]["delivery_status"]
          id?: string
          message_content?: string | null
          notification_type: Database["public"]["Enums"]["shift_notification_type"]
          sent_at?: string
          sent_to: string
          shift_id?: string | null
          whatsapp_message_id?: string | null
        }
        Update: {
          coverage_request_id?: string | null
          created_at?: string
          delivery_status?: Database["public"]["Enums"]["delivery_status"]
          id?: string
          message_content?: string | null
          notification_type?: Database["public"]["Enums"]["shift_notification_type"]
          sent_at?: string
          sent_to?: string
          shift_id?: string | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shift_notifications_coverage_request_id_fkey"
            columns: ["coverage_request_id"]
            isOneToOne: false
            referencedRelation: "shift_coverage_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_notifications_sent_to_fkey"
            columns: ["sent_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shift_notifications_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "care_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      social_share_links: {
        Row: {
          campaign: string
          caption: string | null
          content_slug: string
          copied_at: string | null
          full_url: string
          generated_at: string
          generated_by: string | null
          id: string
          platform: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          caption?: string | null
          content_slug: string
          copied_at?: string | null
          full_url: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          platform: string
          post_id: string
        }
        Update: {
          campaign?: string
          caption?: string | null
          content_slug?: string
          copied_at?: string | null
          full_url?: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          platform?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_share_links_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          audience: string
          button_text: string
          created_at: string | null
          description: string | null
          duration_days: number
          features: Json | null
          id: string
          is_active: boolean
          is_popular: boolean
          name: string
          period_monthly: string
          period_weekly: string
          price: number
          price_monthly: number | null
          price_weekly: number | null
          slug: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          audience?: string
          button_text?: string
          created_at?: string | null
          description?: string | null
          duration_days: number
          features?: Json | null
          id?: string
          is_active?: boolean
          is_popular?: boolean
          name: string
          period_monthly?: string
          period_weekly?: string
          price: number
          price_monthly?: number | null
          price_weekly?: number | null
          slug?: string | null
          sort_order?: number
        }
        Update: {
          audience?: string
          button_text?: string
          created_at?: string | null
          description?: string | null
          duration_days?: number
          features?: Json | null
          id?: string
          is_active?: boolean
          is_popular?: boolean
          name?: string
          period_monthly?: string
          period_weekly?: string
          price?: number
          price_monthly?: number | null
          price_weekly?: number | null
          slug?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      support_requests: {
        Row: {
          created_at: string
          id: string
          message: string
          request_type: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          request_type: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          request_type?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      tav_analytics: {
        Row: {
          id: string
          metadata: Json | null
          metric_type: string
          metric_value: number | null
          session_id: string | null
          timestamp: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          metadata?: Json | null
          metric_type: string
          metric_value?: number | null
          session_id?: string | null
          timestamp?: string
        }
        Update: {
          id?: string
          metadata?: Json | null
          metric_type?: string
          metric_value?: number | null
          session_id?: string | null
          timestamp?: string
        }
        Relationships: [
          {
            foreignKeyName: "tav_analytics_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "tav_demo_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      tav_demo_sessions: {
        Row: {
          company_name: string | null
          conversation_data: Json | null
          conversion_stage: string | null
          created_at: string
          customization_preferences: Json | null
          demo_duration_seconds: number | null
          demo_type: string
          email_captured: string | null
          form_interactions: number | null
          id: string
          lead_captured: boolean | null
          messages_sent: number | null
          session_token: string
          updated_at: string
          use_case_selected: string | null
          visitor_ip: string | null
          visitor_location: Json | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          conversation_data?: Json | null
          conversion_stage?: string | null
          created_at?: string
          customization_preferences?: Json | null
          demo_duration_seconds?: number | null
          demo_type?: string
          email_captured?: string | null
          form_interactions?: number | null
          id?: string
          lead_captured?: boolean | null
          messages_sent?: number | null
          session_token: string
          updated_at?: string
          use_case_selected?: string | null
          visitor_ip?: string | null
          visitor_location?: Json | null
        }
        Update: {
          company_name?: string | null
          conversation_data?: Json | null
          conversion_stage?: string | null
          created_at?: string
          customization_preferences?: Json | null
          demo_duration_seconds?: number | null
          demo_type?: string
          email_captured?: string | null
          form_interactions?: number | null
          id?: string
          lead_captured?: boolean | null
          messages_sent?: number | null
          session_token?: string
          updated_at?: string
          use_case_selected?: string | null
          visitor_ip?: string | null
          visitor_location?: Json | null
        }
        Relationships: []
      }
      tav_leads: {
        Row: {
          budget_range: string | null
          company_name: string | null
          company_size: string | null
          created_at: string
          demo_session_id: string | null
          email: string
          full_name: string | null
          id: string
          industry: string | null
          lead_score: number | null
          notes: string | null
          qualification_status: string | null
          technical_expertise: string | null
          timeline: string | null
          updated_at: string
          use_case: string
        }
        ComputedFields: never
        Insert: {
          budget_range?: string | null
          company_name?: string | null
          company_size?: string | null
          created_at?: string
          demo_session_id?: string | null
          email: string
          full_name?: string | null
          id?: string
          industry?: string | null
          lead_score?: number | null
          notes?: string | null
          qualification_status?: string | null
          technical_expertise?: string | null
          timeline?: string | null
          updated_at?: string
          use_case: string
        }
        Update: {
          budget_range?: string | null
          company_name?: string | null
          company_size?: string | null
          created_at?: string
          demo_session_id?: string | null
          email?: string
          full_name?: string | null
          id?: string
          industry?: string | null
          lead_score?: number | null
          notes?: string | null
          qualification_status?: string | null
          technical_expertise?: string | null
          timeline?: string | null
          updated_at?: string
          use_case?: string
        }
        Relationships: [
          {
            foreignKeyName: "tav_leads_demo_session_id_fkey"
            columns: ["demo_session_id"]
            isOneToOne: false
            referencedRelation: "tav_demo_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      tav_plans: {
        Row: {
          created_at: string
          display_order: number | null
          features: NonNullable<Json>
          id: string
          is_active: boolean | null
          limits: NonNullable<Json>
          plan_name: string
          plan_type: string
          price_annual: number | null
          price_monthly: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean | null
          limits?: NonNullable<Json>
          plan_name: string
          plan_type: string
          price_annual?: number | null
          price_monthly?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          features?: NonNullable<Json>
          id?: string
          is_active?: boolean | null
          limits?: NonNullable<Json>
          plan_name?: string
          plan_type?: string
          price_annual?: number | null
          price_monthly?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      training_modules: {
        Row: {
          created_at: string | null
          description: string | null
          estimated_time: string
          icon: string
          id: string
          order_index: number
          title: string
          total_lessons: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          estimated_time: string
          icon: string
          id?: string
          order_index: number
          title: string
          total_lessons: number
        }
        Update: {
          created_at?: string | null
          description?: string | null
          estimated_time?: string
          icon?: string
          id?: string
          order_index?: number
          title?: string
          total_lessons?: number
        }
        Relationships: []
      }
      urgent_availability: {
        Row: {
          admin_featured: boolean
          available_from: string
          available_until: string | null
          caregiver_id: string
          created_at: string
          created_by: string | null
          featured_order: number | null
          id: string
          notes: string | null
          preferred_hours: string | null
          reason: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_featured?: boolean
          available_from?: string
          available_until?: string | null
          caregiver_id: string
          created_at?: string
          created_by?: string | null
          featured_order?: number | null
          id?: string
          notes?: string | null
          preferred_hours?: string | null
          reason?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          admin_featured?: boolean
          available_from?: string
          available_until?: string | null
          caregiver_id?: string
          created_at?: string
          created_by?: string | null
          featured_order?: number | null
          id?: string
          notes?: string | null
          preferred_hours?: string | null
          reason?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "urgent_availability_caregiver_id_fkey"
            columns: ["caregiver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "urgent_availability_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_cohorts: {
        Row: {
          assigned_at: string
          cohort_data: Json | null
          cohort_name: string
          cohort_type: string
          created_at: string | null
          id: string
          is_active: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string
          cohort_data?: Json | null
          cohort_name: string
          cohort_type: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          user_id?: string | null
        }
        Update: {
          assigned_at?: string
          cohort_data?: Json | null
          cohort_name?: string
          cohort_type?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_cohorts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_events: {
        Row: {
          additional_data: Json | null
          event_timestamp: string | null
          event_type: string | null
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          additional_data?: Json | null
          event_timestamp?: string | null
          event_type?: string | null
          id?: never
          user_id?: string | null
        }
        Update: {
          additional_data?: Json | null
          event_timestamp?: string | null
          event_type?: string | null
          id?: never
          user_id?: string | null
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          category: string | null
          contact_info: Json | null
          created_at: string
          feedback_type: string
          id: string
          keywords: string[] | null
          message: string
          metadata: Json | null
          priority: string
          rating: number | null
          response_time_hours: number | null
          satisfaction_prediction: number | null
          sentiment_label: string | null
          sentiment_score: number | null
          status: string
          subject: string
          updated_at: string
          urgency_score: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          contact_info?: Json | null
          created_at?: string
          feedback_type: string
          id?: string
          keywords?: string[] | null
          message: string
          metadata?: Json | null
          priority?: string
          rating?: number | null
          response_time_hours?: number | null
          satisfaction_prediction?: number | null
          sentiment_label?: string | null
          sentiment_score?: number | null
          status?: string
          subject: string
          updated_at?: string
          urgency_score?: number | null
          user_id?: string | null
        }
        Update: {
          category?: string | null
          contact_info?: Json | null
          created_at?: string
          feedback_type?: string
          id?: string
          keywords?: string[] | null
          message?: string
          metadata?: Json | null
          priority?: string
          rating?: number | null
          response_time_hours?: number | null
          satisfaction_prediction?: number | null
          sentiment_label?: string | null
          sentiment_score?: number | null
          status?: string
          subject?: string
          updated_at?: string
          urgency_score?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_journey: {
        Row: {
          event_data: Json | null
          event_timestamp: string | null
          event_type: string | null
          id: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          event_data?: Json | null
          event_timestamp?: string | null
          event_type?: string | null
          id?: never
          user_id?: string | null
        }
        Update: {
          event_data?: Json | null
          event_timestamp?: string | null
          event_type?: string | null
          id?: never
          user_id?: string | null
        }
        Relationships: []
      }
      user_journey_funnels: {
        Row: {
          additional_data: Json | null
          completed_at: string | null
          conversion_time_seconds: number | null
          created_at: string | null
          entered_at: string
          funnel_name: string
          id: string
          session_id: string
          stage_name: string
          stage_order: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          additional_data?: Json | null
          completed_at?: string | null
          conversion_time_seconds?: number | null
          created_at?: string | null
          entered_at?: string
          funnel_name: string
          id?: string
          session_id: string
          stage_name: string
          stage_order: number
          user_id?: string | null
        }
        Update: {
          additional_data?: Json | null
          completed_at?: string | null
          conversion_time_seconds?: number | null
          created_at?: string | null
          entered_at?: string
          funnel_name?: string
          id?: string
          session_id?: string
          stage_name?: string
          stage_order?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_journey_funnels_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_journey_progress: {
        Row: {
          completed_steps: Json | null
          completion_percentage: number | null
          created_at: string | null
          current_step: number | null
          id: string
          last_activity_at: string | null
          role: string
          total_steps: number
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_steps?: Json | null
          completion_percentage?: number | null
          created_at?: string | null
          current_step?: number | null
          id?: string
          last_activity_at?: string | null
          role: string
          total_steps: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          completed_steps?: Json | null
          completion_percentage?: number | null
          created_at?: string | null
          current_step?: number | null
          id?: string
          last_activity_at?: string | null
          role?: string
          total_steps?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_journey_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_module_progress: {
        Row: {
          completed_lessons: number | null
          created_at: string | null
          id: string
          last_accessed: string | null
          module_id: string | null
          status: Database["public"]["Enums"]["module_status"] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          completed_lessons?: number | null
          created_at?: string | null
          id?: string
          last_accessed?: string | null
          module_id?: string | null
          status?: Database["public"]["Enums"]["module_status"] | null
          user_id?: string | null
        }
        Update: {
          completed_lessons?: number | null
          created_at?: string | null
          id?: string
          last_accessed?: string | null
          module_id?: string | null
          status?: Database["public"]["Enums"]["module_status"] | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_module_progress_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "training_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          created_at: string | null
          end_date: string
          id: string
          last_payment_date: string | null
          next_payment_date: string | null
          payment_method: string | null
          paypal_order_id: string | null
          paypal_payer_id: string | null
          paypal_subscription_id: string | null
          plan_id: string
          start_date: string | null
          status: string
          subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          end_date: string
          id?: string
          last_payment_date?: string | null
          next_payment_date?: string | null
          payment_method?: string | null
          paypal_order_id?: string | null
          paypal_payer_id?: string | null
          paypal_subscription_id?: string | null
          plan_id: string
          start_date?: string | null
          status?: string
          subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          end_date?: string
          id?: string
          last_payment_date?: string | null
          next_payment_date?: string | null
          payment_method?: string | null
          paypal_order_id?: string | null
          paypal_payer_id?: string | null
          paypal_subscription_id?: string | null
          plan_id?: string
          start_date?: string | null
          status?: string
          subscription_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      video_brand_snippets: {
        Row: {
          category: string
          created_at: string
          id: string
          is_active: boolean
          notes: string | null
          text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          text: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          text?: string
          updated_at?: string
        }
        Relationships: []
      }
      video_scripts: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          render_bucket_name: string | null
          render_completed_at: string | null
          render_function_name: string | null
          render_id: string | null
          render_notes: string | null
          render_progress: number | null
          render_started_at: string | null
          render_status: string
          rendered_url: string | null
          scenes: NonNullable<Json>
          template_id: string
          title: string
          topic: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          render_bucket_name?: string | null
          render_completed_at?: string | null
          render_function_name?: string | null
          render_id?: string | null
          render_notes?: string | null
          render_progress?: number | null
          render_started_at?: string | null
          render_status?: string
          rendered_url?: string | null
          scenes: NonNullable<Json>
          template_id: string
          title: string
          topic?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          render_bucket_name?: string | null
          render_completed_at?: string | null
          render_function_name?: string | null
          render_id?: string | null
          render_notes?: string | null
          render_progress?: number | null
          render_started_at?: string | null
          render_status?: string
          rendered_url?: string | null
          scenes?: NonNullable<Json>
          template_id?: string
          title?: string
          topic?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_scripts_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "video_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      video_templates: {
        Row: {
          created_at: string
          description: string | null
          duration_seconds: number
          id: string
          is_active: boolean
          name: string
          scene_schema: NonNullable<Json>
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          duration_seconds: number
          id?: string
          is_active?: boolean
          name: string
          scene_schema: NonNullable<Json>
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          duration_seconds?: number
          id?: string
          is_active?: boolean
          name?: string
          scene_schema?: NonNullable<Json>
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      visit_bookings: {
        Row: {
          admin_notes: string | null
          admin_status: Database["public"]["Enums"]["admin_status_enum"] | null
          availability_slot_id: string
          booking_date: string
          booking_time: string
          cancellation_reason: string | null
          cancelled_at: string | null
          confirmation_sent: boolean
          created_at: string
          family_address: string | null
          family_phone: string | null
          id: string
          is_cancelled: boolean | null
          nurse_assigned: string | null
          original_booking_date: string | null
          original_booking_time: string | null
          payment_amount: number | null
          payment_currency: string | null
          payment_reference: string | null
          payment_status: string | null
          reschedule_count: number | null
          reschedule_reason: string | null
          status: string
          updated_at: string
          user_full_name: string | null
          user_id: string
          user_notes: string | null
          user_whatsapp: string | null
          visit_notes: Json | null
          visit_type: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          admin_status?: Database["public"]["Enums"]["admin_status_enum"] | null
          availability_slot_id: string
          booking_date: string
          booking_time: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          confirmation_sent?: boolean
          created_at?: string
          family_address?: string | null
          family_phone?: string | null
          id?: string
          is_cancelled?: boolean | null
          nurse_assigned?: string | null
          original_booking_date?: string | null
          original_booking_time?: string | null
          payment_amount?: number | null
          payment_currency?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          reschedule_count?: number | null
          reschedule_reason?: string | null
          status?: string
          updated_at?: string
          user_full_name?: string | null
          user_id: string
          user_notes?: string | null
          user_whatsapp?: string | null
          visit_notes?: Json | null
          visit_type?: string
        }
        Update: {
          admin_notes?: string | null
          admin_status?: Database["public"]["Enums"]["admin_status_enum"] | null
          availability_slot_id?: string
          booking_date?: string
          booking_time?: string
          cancellation_reason?: string | null
          cancelled_at?: string | null
          confirmation_sent?: boolean
          created_at?: string
          family_address?: string | null
          family_phone?: string | null
          id?: string
          is_cancelled?: boolean | null
          nurse_assigned?: string | null
          original_booking_date?: string | null
          original_booking_time?: string | null
          payment_amount?: number | null
          payment_currency?: string | null
          payment_reference?: string | null
          payment_status?: string | null
          reschedule_count?: number | null
          reschedule_reason?: string | null
          status?: string
          updated_at?: string
          user_full_name?: string | null
          user_id?: string
          user_notes?: string | null
          user_whatsapp?: string | null
          visit_notes?: Json | null
          visit_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_visit_bookings_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_bookings_availability_slot_id_fkey"
            columns: ["availability_slot_id"]
            isOneToOne: false
            referencedRelation: "admin_availability_slots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_bookings_nurse_assigned_fkey"
            columns: ["nurse_assigned"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_id: string
          event_type: string
          id: string
          processed: boolean
          processed_at: string | null
          provider: string
          raw_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          event_id: string
          event_type: string
          id?: string
          processed?: boolean
          processed_at?: string | null
          provider?: string
          raw_data: NonNullable<Json>
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_id?: string
          event_type?: string
          id?: string
          processed?: boolean
          processed_at?: string | null
          provider?: string
          raw_data?: NonNullable<Json>
        }
        Relationships: []
      }
      whatsapp_api_care_notes: {
        Row: {
          care_plan_id: string | null
          caregiver_id: string | null
          created_at: string
          family_id: string | null
          id: string
          media_urls: Json | null
          note_content: string
          note_type: string
          processed_at: string | null
          structured_data: Json | null
          submitted_via_whatsapp: boolean | null
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          care_plan_id?: string | null
          caregiver_id?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          media_urls?: Json | null
          note_content: string
          note_type?: string
          processed_at?: string | null
          structured_data?: Json | null
          submitted_via_whatsapp?: boolean | null
          whatsapp_message_id?: string | null
        }
        Update: {
          care_plan_id?: string | null
          caregiver_id?: string | null
          created_at?: string
          family_id?: string | null
          id?: string
          media_urls?: Json | null
          note_content?: string
          note_type?: string
          processed_at?: string | null
          structured_data?: Json | null
          submitted_via_whatsapp?: boolean | null
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_api_care_notes_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_api_consent: {
        Row: {
          consent_date: string | null
          consent_given: boolean
          consent_method: string | null
          created_at: string
          formatted_phone: string
          id: string
          message_categories: Json | null
          opt_out_date: string | null
          opt_out_reason: string | null
          phone_number: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consent_date?: string | null
          consent_given?: boolean
          consent_method?: string | null
          created_at?: string
          formatted_phone: string
          id?: string
          message_categories?: Json | null
          opt_out_date?: string | null
          opt_out_reason?: string | null
          phone_number: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          consent_date?: string | null
          consent_given?: boolean
          consent_method?: string | null
          created_at?: string
          formatted_phone?: string
          id?: string
          message_categories?: Json | null
          opt_out_date?: string | null
          opt_out_reason?: string | null
          phone_number?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      whatsapp_api_message_delivery: {
        Row: {
          delivered_at: string | null
          delivery_status: string
          failure_reason: string | null
          id: string
          message_content: string | null
          message_id: string
          message_type: string
          read_at: string | null
          recipient_phone: string
          sent_at: string
          sent_by: string | null
          template_name: string | null
          template_variables: Json | null
          webhook_data: Json | null
        }
        ComputedFields: never
        Insert: {
          delivered_at?: string | null
          delivery_status?: string
          failure_reason?: string | null
          id?: string
          message_content?: string | null
          message_id: string
          message_type?: string
          read_at?: string | null
          recipient_phone: string
          sent_at?: string
          sent_by?: string | null
          template_name?: string | null
          template_variables?: Json | null
          webhook_data?: Json | null
        }
        Update: {
          delivered_at?: string | null
          delivery_status?: string
          failure_reason?: string | null
          id?: string
          message_content?: string | null
          message_id?: string
          message_type?: string
          read_at?: string | null
          recipient_phone?: string
          sent_at?: string
          sent_by?: string | null
          template_name?: string | null
          template_variables?: Json | null
          webhook_data?: Json | null
        }
        Relationships: []
      }
      whatsapp_api_templates: {
        Row: {
          approved_at: string | null
          created_at: string
          created_by: string | null
          id: string
          language_code: string
          meta_template_id: string | null
          rejection_reason: string | null
          status: string
          template_category: string
          template_content: NonNullable<Json>
          template_name: string
          updated_at: string
          variables: Json | null
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          language_code?: string
          meta_template_id?: string | null
          rejection_reason?: string | null
          status?: string
          template_category: string
          template_content: NonNullable<Json>
          template_name: string
          updated_at?: string
          variables?: Json | null
        }
        Update: {
          approved_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          language_code?: string
          meta_template_id?: string | null
          rejection_reason?: string | null
          status?: string
          template_category?: string
          template_content?: NonNullable<Json>
          template_name?: string
          updated_at?: string
          variables?: Json | null
        }
        Relationships: []
      }
      whatsapp_api_webhook_events: {
        Row: {
          created_at: string
          error_message: string | null
          event_type: string
          id: string
          message_id: string | null
          phone_number: string | null
          processed: boolean | null
          processed_at: string | null
          raw_payload: NonNullable<Json>
          webhook_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          event_type: string
          id?: string
          message_id?: string | null
          phone_number?: string | null
          processed?: boolean | null
          processed_at?: string | null
          raw_payload: NonNullable<Json>
          webhook_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          event_type?: string
          id?: string
          message_id?: string | null
          phone_number?: string | null
          processed?: boolean | null
          processed_at?: string | null
          raw_payload?: NonNullable<Json>
          webhook_id?: string
        }
        Relationships: []
      }
      whatsapp_auth: {
        Row: {
          code_expires_at: string | null
          country_code: string
          created_at: string | null
          formatted_number: string
          id: string
          is_verified: boolean | null
          last_verification_attempt: string | null
          phone_number: string
          updated_at: string | null
          user_metadata: Json | null
          verification_attempts: number | null
          verification_code: string | null
        }
        ComputedFields: never
        Insert: {
          code_expires_at?: string | null
          country_code?: string
          created_at?: string | null
          formatted_number: string
          id?: string
          is_verified?: boolean | null
          last_verification_attempt?: string | null
          phone_number: string
          updated_at?: string | null
          user_metadata?: Json | null
          verification_attempts?: number | null
          verification_code?: string | null
        }
        Update: {
          code_expires_at?: string | null
          country_code?: string
          created_at?: string | null
          formatted_number?: string
          id?: string
          is_verified?: boolean | null
          last_verification_attempt?: string | null
          phone_number?: string
          updated_at?: string | null
          user_metadata?: Json | null
          verification_attempts?: number | null
          verification_code?: string | null
        }
        Relationships: []
      }
      whatsapp_message_log: {
        Row: {
          content: string
          created_at: string
          delivery_status: string | null
          direction: string
          id: string
          message_id: string | null
          message_type: string
          phone_number: string
          processed: boolean
          processed_at: string | null
          status: string | null
          template_name: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          delivery_status?: string | null
          direction: string
          id?: string
          message_id?: string | null
          message_type: string
          phone_number: string
          processed?: boolean
          processed_at?: string | null
          status?: string | null
          template_name?: string | null
          user_id?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          delivery_status?: string | null
          direction?: string
          id?: string
          message_id?: string | null
          message_type?: string
          phone_number?: string
          processed?: boolean
          processed_at?: string | null
          status?: string | null
          template_name?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_message_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          is_active: boolean | null
          phone_number: string
          session_token: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          is_active?: boolean | null
          phone_number: string
          session_token: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          is_active?: boolean | null
          phone_number?: string
          session_token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      work_log_expenses: {
        Row: {
          amount: number
          category: string
          created_at: string | null
          description: string
          id: string
          receipt_url: string | null
          status: string
          updated_at: string | null
          work_log_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          category: string
          created_at?: string | null
          description: string
          id?: string
          receipt_url?: string | null
          status?: string
          updated_at?: string | null
          work_log_id: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string | null
          description?: string
          id?: string
          receipt_url?: string | null
          status?: string
          updated_at?: string | null
          work_log_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_log_expenses_work_log_id_fkey"
            columns: ["work_log_id"]
            isOneToOne: false
            referencedRelation: "work_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      work_logs: {
        Row: {
          base_rate: number | null
          care_plan_id: string
          care_team_member_id: string
          created_at: string | null
          end_time: string
          id: string
          notes: string | null
          rate_multiplier: number | null
          rate_type: string | null
          shift_id: string | null
          start_time: string
          status: string | null
          submitted_by_role: string | null
          submitted_by_user_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          base_rate?: number | null
          care_plan_id: string
          care_team_member_id: string
          created_at?: string | null
          end_time: string
          id?: string
          notes?: string | null
          rate_multiplier?: number | null
          rate_type?: string | null
          shift_id?: string | null
          start_time: string
          status?: string | null
          submitted_by_role?: string | null
          submitted_by_user_id?: string | null
          updated_at?: string | null
        }
        Update: {
          base_rate?: number | null
          care_plan_id?: string
          care_team_member_id?: string
          created_at?: string | null
          end_time?: string
          id?: string
          notes?: string | null
          rate_multiplier?: number | null
          rate_type?: string | null
          shift_id?: string | null
          start_time?: string
          status?: string | null
          submitted_by_role?: string | null
          submitted_by_user_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "work_logs_care_plan_id_fkey"
            columns: ["care_plan_id"]
            isOneToOne: false
            referencedRelation: "care_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_care_team_member_id_fkey"
            columns: ["care_team_member_id"]
            isOneToOne: false
            referencedRelation: "care_team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_shift_id_fkey"
            columns: ["shift_id"]
            isOneToOne: false
            referencedRelation: "care_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_delete_user: { Args: { target_user_id: string }; Returns: Json }
      admin_get_all_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          address: string
          available_for_matching: boolean
          avatar_url: string
          care_types: string[]
          created_at: string
          email: string
          full_name: string
          id: string
          location: string
          phone_number: string
          professional_type: string
          role: Database["public"]["Enums"]["user_role"]
          specialized_care: string[]
          updated_at: string
          years_of_experience: string
        }[]
      }
      admin_get_all_profiles_secure: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_status: string
          account_status_changed_at: string
          account_status_reason: string
          address: string
          available_for_matching: boolean
          avatar_url: string
          care_types: string[]
          care_urgency: Database["public"]["Enums"]["care_urgency"]
          created_at: string
          email: string
          full_name: string
          id: string
          location: string
          phone_number: string
          professional_type: string
          role: Database["public"]["Enums"]["user_role"]
          specialized_care: string[]
          updated_at: string
          years_of_experience: string
        }[]
      }
      admin_get_user_auth_history: {
        Args: { target_user_id: string }
        Returns: {
          actor_email: string
          auth_created_at: string
          auth_last_sign_in_at: string
          event_type: string
          id: string
          ip_address: string
          occurred_at: string
          provider: string
        }[]
      }
      admin_get_user_journey_progress: {
        Args: { target_user_id: string }
        Returns: {
          completion_percentage: number
          current_step: number
          last_activity_at: string
          role: string
          total_steps: number
          user_id: string
        }[]
      }
      admin_start_contact_trial: {
        Args: { _kind: string; _user_id: string }
        Returns: undefined
      }
      calculate_and_update_journey_progress: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      calculate_and_update_journey_progress_fixed: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      calculate_customer_health_score: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      calculate_unified_match_score: {
        Args: { target_caregiver_id: string; target_family_user_id: string }
        Returns: Json
      }
      can_access_professional_data: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      cancel_visit_booking: {
        Args: { booking_id: string; reason?: string }
        Returns: undefined
      }
      caregiver_document_visible: {
        Args: { p_access: string; p_stage: string; p_type: string }
        Returns: boolean
      }
      caregiver_review_stage: { Args: { p_caregiver: string }; Returns: string }
      cleanup_expired_whatsapp_codes: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_stale_assignments: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      create_admin_assignment: {
        Args: {
          admin_override_score?: number
          assignment_notes?: string
          assignment_reason?: string
          calculated_match_score: number
          target_caregiver_id: string
          target_family_user_id: string
        }
        Returns: string
      }
      create_automatic_assignment: {
        Args: {
          algorithm_version_param?: string
          assignment_explanation?: string
          calculated_match_score: number
          calculated_shift_compatibility_score?: number
          target_caregiver_id: string
          target_family_user_id: string
        }
        Returns: string
      }
      create_unified_assignment: {
        Args: {
          admin_override_score_param?: number
          assignment_notes_param?: string
          assignment_reason_param?: string
          assignment_type_param: string
          care_plan_id_param?: string
          target_caregiver_id: string
          target_family_user_id: string
        }
        Returns: string
      }
      detect_medication_conflicts: {
        Args: {
          p_administered_at: string
          p_medication_id: string
          p_time_window_hours?: number
        }
        Returns: {
          administered_at: string
          administered_by: string
          administered_by_role: string
          id: string
          notes: string
          status: string
        }[]
      }
      detect_stale_assignments: {
        Args: Record<PropertyKey, never>
        Returns: {
          assignment_id: string
          assignment_type: string
          caregiver_id: string
          family_user_id: string
          issue: string
        }[]
      }
      edit_screening_answer: {
        Args: { p_question_index: number; p_session: string; p_text: string }
        Returns: undefined
      }
      ensure_my_screening_sessions: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      ensure_reel_ref: { Args: { _profile_id: string }; Returns: string }
      family_can_view_caregiver_document: {
        Args: { p_path: string }
        Returns: boolean
      }
      family_caregiver_access: {
        Args: { p_caregiver: string }
        Returns: string
      }
      format_whatsapp_number: {
        Args: { country_code_input?: string; phone_input: string }
        Returns: string
      }
      generate_admin_configured_slots: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_default_availability_slots: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      get_blog_comments: {
        Args: { _post_slug: string }
        Returns: {
          author_name: string
          body: string
          created_at: string
          id: string
          post_slug: string
        }[]
      }
      get_blog_like_count: { Args: { _post_slug: string }; Returns: number }
      get_caregiver_match_outlook: {
        Args: { _user_id?: string }
        Returns: Json
      }
      get_caregiver_vetting_details: {
        Args: { p_caregiver: string }
        Returns: Json
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_family_care_area: { Args: { _user_id?: string }; Returns: Json }
      get_family_match_outlook: { Args: { _user_id?: string }; Returns: Json }
      get_family_profiles_for_professional_chat: {
        Args: { professional_user_id: string }
        Returns: {
          avatar_url: string
          full_name: string
          id: string
        }[]
      }
      get_feature_vote_count: { Args: { feature_id: string }; Returns: number }
      get_match_chat_access: {
        Args: { _other_id: string }
        Returns: {
          allowed: boolean
          phone: string
          reason: string
        }[]
      }
      get_match_chat_access_as: {
        Args: { _as_user: string; _other_id: string }
        Returns: {
          allowed: boolean
          phone: string
          reason: string
        }[]
      }
      get_my_best_match_preview: { Args: { _user_id?: string }; Returns: Json }
      get_professional_accessible_family_profiles: {
        Args: { professional_id: string }
        Returns: {
          full_name: string
          id: string
          role: Database["public"]["Enums"]["user_role"]
        }[]
      }
      get_professional_care_plan_team_members: {
        Args: { plan_id: string }
        Returns: {
          avatar_url: string
          care_plan_id: string
          caregiver_id: string
          full_name: string
          id: string
          phone_number: string
          professional_type: string
          role: string
          status: string
        }[]
      }
      get_public_family_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          care_schedule: string
          care_types: string[]
          care_urgency: Database["public"]["Enums"]["care_urgency"]
          chronic_illness_type: string
          diagnosed_conditions: string
          full_name: string
          id: string
          location: string
        }[]
      }
      get_public_professional_profiles: {
        Args: { ids: string[] }
        Returns: {
          avatar_url: string
          care_schedule: string
          care_types: string[]
          expected_rate: string
          full_name: string
          hourly_rate: string
          id: string
          location: string
          professional_type: string
          years_of_experience: string
        }[]
      }
      get_reel_growth_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_reel_safe_caregiver: { Args: { ref: string }; Returns: Json }
      get_reel_safe_need: { Args: { ref: string }; Returns: Json }
      get_reel_screening_sets: {
        Args: { ref: string }
        Returns: {
          set_title: string
          status: string
          summary: string
        }[]
      }
      get_requesting_family_profiles: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          full_name: string
          id: string
          location: string
        }[]
      }
      get_screening_session_by_token: {
        Args: { p_token: string }
        Returns: Json
      }
      get_unmatched_family_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_user_profile_secure: {
        Args: { target_user_id: string }
        Returns: {
          additional_notes: string
          address: string
          available_for_matching: boolean
          avatar_url: string
          background_check: boolean
          budget_preferences: string
          care_recipient_name: string
          care_schedule: string
          care_services: string[]
          care_types: string[]
          caregiver_preferences: string
          caregiver_type: string
          certifications: string[]
          commute_mode: string
          created_at: string
          custom_schedule: string
          emergency_contact: string
          first_name: string
          full_name: string
          hourly_rate: string
          id: string
          languages: string[]
          last_login_at: string
          last_name: string
          location: string
          phone_number: string
          preferred_contact_method: string
          preferred_work_locations: string
          professional_type: string
          relationship: string
          role: Database["public"]["Enums"]["user_role"]
          special_needs: string[]
          specialized_care: string[]
          updated_at: string
          video_available: boolean
          visit_notes: string
          visit_payment_reference: string
          visit_payment_status: string
          visit_scheduling_status: string
          years_of_experience: string
        }[]
      }
      get_work_area_match_eligibility: {
        Args: { _other_ids: string[]; _viewer_id?: string }
        Returns: {
          eligible: boolean
          other_id: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      has_user_voted_for_feature: {
        Args: { feature_id: string; user_id: string }
        Returns: boolean
      }
      increment_verification_attempts: {
        Args: { phone_input: string }
        Returns: undefined
      }
      is_account_limited: { Args: { _uid: string }; Returns: boolean }
      is_current_user_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      list_my_first_visits: { Args: Record<PropertyKey, never>; Returns: Json }
      list_public_available_caregivers: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          care_services: string[]
          caregiver_id: string
          description: string
          display_order: number
          featured_image_url: string
          first_name: string
          headline: string
          is_featured: boolean
          location: string
          spotlight_id: string
          years_of_experience: string
        }[]
      }
      list_reel_candidates: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin_name: string
          area: string
          care_type: string
          request_ref: string
        }[]
      }
      list_reel_caregiver_candidates: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin_name: string
          area: string
          care_type: string
          request_ref: string
        }[]
      }
      list_reel_match_stories: {
        Args: Record<PropertyKey, never>
        Returns: {
          caregiver_ref: string
          created_at: string
          family_ref: string
          id: string
          milestone: string
        }[]
      }
      propose_first_visit: {
        Args: {
          p_caregiver: string
          p_checklist: Json
          p_date: string
          p_hours: number
          p_notes: string
          p_time: string
          p_type: string
        }
        Returns: string
      }
      recalculate_all_journey_progress: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      reel_need_categories: { Args: { _needs: string[] }; Returns: string[] }
      reel_town_region: {
        Args: { _address: string }
        Returns: {
          region: string
          town: string
        }[]
      }
      request_caregiver_match: {
        Args: { p_caregiver: string }
        Returns: string
      }
      request_my_contact_trial: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      request_my_family_contact_trial: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reschedule_visit_booking: {
        Args: {
          booking_id: string
          new_date: string
          new_slot_id: string
          new_time: string
          reason?: string
        }
        Returns: undefined
      }
      reset_user_assignments: {
        Args: { target_family_user_id: string }
        Returns: undefined
      }
      review_contact_trial: {
        Args: { _approve: boolean; _professional_id: string }
        Returns: undefined
      }
      review_family_contact_trial: {
        Args: { _approve: boolean; _family_id: string }
        Returns: undefined
      }
      save_screening_session_by_token: {
        Args: { p_complete?: boolean; p_responses?: Json; p_token: string }
        Returns: undefined
      }
      set_caregiver_engagement_ready: {
        Args: { p_caregiver: string; p_ready: boolean }
        Returns: undefined
      }
      set_profile_heard_about: {
        Args: { _other: string; _sources: string[] }
        Returns: undefined
      }
      sync_admin_role_to_jwt: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      tavara_region: { Args: { _t: string }; Returns: string }
      tavara_tokens: { Args: { _t: string }; Returns: string[] }
      trigger_automatic_assignment_process: {
        Args: { target_family_user_id?: string }
        Returns: string
      }
      update_care_plan_status: {
        Args: { new_status: string; plan_id: string }
        Returns: undefined
      }
      update_first_visit: {
        Args: { p_id: string; p_note: string; p_status: string }
        Returns: undefined
      }
      update_site_visit_status: {
        Args: { new_status: string; plan_id: string }
        Returns: undefined
      }
      update_user_profile:
        | { Args: { profile_data: Json }; Returns: undefined }
        | {
            Args: { profile_data: Json; user_id_param: string }
            Returns: undefined
          }
      update_video_availability: {
        Args: { available: boolean; user_id_param: string }
        Returns: undefined
      }
      update_visit_payment_status: {
        Args: {
          payment_reference_param?: string
          payment_status_param: string
          user_id_param: string
        }
        Returns: undefined
      }
      validate_admin_signup_code: {
        Args: { provided_code: string }
        Returns: boolean
      }
      validate_whatsapp_number: {
        Args: { phone_input: string }
        Returns: boolean
      }
      work_area_allowed: {
        Args: { _allowed: string[]; _area: string; _excluded: string[] }
        Returns: boolean
      }
      work_area_key: { Args: { _area: string }; Returns: string }
    }
    Enums: {
      admin_status_enum:
        | "pending"
        | "confirmed"
        | "cancelled"
        | "completed"
        | "locked"
      app_role: "admin" | "moderator" | "user"
      care_supply_cadence: "weekly" | "biweekly" | "monthly" | "one_time"
      care_supply_subscription_status: "active" | "paused" | "cancelled"
      care_urgency:
        | "immediate"
        | "within_week"
        | "within_month"
        | "planning_ahead"
        | "flexible"
      chatbot_message_type: "text" | "option" | "handoff" | "form"
      chatbot_sender_type: "user" | "bot" | "human_agent"
      chatbot_status: "active" | "completed" | "abandoned"
      content_type: "text" | "image" | "video"
      coverage_claim_status:
        | "pending_family_confirmation"
        | "confirmed"
        | "declined"
      coverage_request_status:
        | "pending_family_approval"
        | "approved"
        | "denied"
        | "expired"
      delivery_status: "sent" | "delivered" | "failed" | "pending"
      feature_status:
        | "planned"
        | "in_development"
        | "ready_for_demo"
        | "launched"
      lead_quality: "high" | "medium" | "low" | "unqualified"
      meal_type:
        | "morning_drink"
        | "breakfast"
        | "morning_snack"
        | "lunch"
        | "afternoon_snack"
        | "dinner"
      module_status: "not_started" | "in_progress" | "completed"
      registration_status: "started" | "in_progress" | "completed" | "abandoned"
      section_status: "not_started" | "in_progress" | "completed"
      shift_notification_type:
        | "reminder_2_days"
        | "reminder_night_before"
        | "coverage_available"
        | "assignment_confirmed"
        | "time_off_request"
        | "coverage_claimed"
      user_role: "family" | "professional" | "community" | "admin" | "agency"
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
      admin_status_enum: [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
        "locked",
      ],
      app_role: ["admin", "moderator", "user"],
      care_supply_cadence: ["weekly", "biweekly", "monthly", "one_time"],
      care_supply_subscription_status: ["active", "paused", "cancelled"],
      care_urgency: [
        "immediate",
        "within_week",
        "within_month",
        "planning_ahead",
        "flexible",
      ],
      chatbot_message_type: ["text", "option", "handoff", "form"],
      chatbot_sender_type: ["user", "bot", "human_agent"],
      chatbot_status: ["active", "completed", "abandoned"],
      content_type: ["text", "image", "video"],
      coverage_claim_status: [
        "pending_family_confirmation",
        "confirmed",
        "declined",
      ],
      coverage_request_status: [
        "pending_family_approval",
        "approved",
        "denied",
        "expired",
      ],
      delivery_status: ["sent", "delivered", "failed", "pending"],
      feature_status: [
        "planned",
        "in_development",
        "ready_for_demo",
        "launched",
      ],
      lead_quality: ["high", "medium", "low", "unqualified"],
      meal_type: [
        "morning_drink",
        "breakfast",
        "morning_snack",
        "lunch",
        "afternoon_snack",
        "dinner",
      ],
      module_status: ["not_started", "in_progress", "completed"],
      registration_status: ["started", "in_progress", "completed", "abandoned"],
      section_status: ["not_started", "in_progress", "completed"],
      shift_notification_type: [
        "reminder_2_days",
        "reminder_night_before",
        "coverage_available",
        "assignment_confirmed",
        "time_off_request",
        "coverage_claimed",
      ],
      user_role: ["family", "professional", "community", "admin", "agency"],
    },
  },
} as const

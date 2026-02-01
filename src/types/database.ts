export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      courses: {
        Row: {
          course_id: string;
          term_code: string;
          subject: string;
          catalog_number: string;
          title: string;
          description: string | null;
          faculty: string | null;
          raw: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          course_id: string;
          term_code: string;
          subject: string;
          catalog_number: string;
          title: string;
          description?: string | null;
          faculty?: string | null;
          raw?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          course_id?: string;
          term_code?: string;
          subject?: string;
          catalog_number?: string;
          title?: string;
          description?: string | null;
          faculty?: string | null;
          raw?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      meetings: {
        Row: {
          id: string;
          term_code: string;
          course_id: string;
          component: string;
          section: string | null;
          start_date: string;
          end_date: string;
          day_pattern: string;
          week_pattern: string | null;
          time_start: string;
          time_end: string;
          location_name: string | null;
          location_raw: string | null;
          building: string | null;
          room: string | null;
          capacity: number;
          enrolled: number;
          instructor: string | null;
          raw: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          term_code: string;
          course_id: string;
          component: string;
          section?: string | null;
          start_date: string;
          end_date: string;
          day_pattern: string;
          week_pattern?: string | null;
          time_start: string;
          time_end: string;
          location_name?: string | null;
          location_raw?: string | null;
          building?: string | null;
          room?: string | null;
          capacity?: number;
          enrolled?: number;
          instructor?: string | null;
          raw?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          term_code?: string;
          course_id?: string;
          component?: string;
          section?: string | null;
          start_date?: string;
          end_date?: string;
          day_pattern?: string;
          week_pattern?: string | null;
          time_start?: string;
          time_end?: string;
          location_name?: string | null;
          location_raw?: string | null;
          building?: string | null;
          room?: string | null;
          capacity?: number;
          enrolled?: number;
          instructor?: string | null;
          raw?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      users: {
        Row: {
          user_id: string;
          handle: string | null;
          email: string | null;
          avatar_url: string | null;
          total_xp: number;
          current_streak: number;
          longest_streak: number;
          last_checkin_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          handle?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          total_xp?: number;
          current_streak?: number;
          longest_streak?: number;
          last_checkin_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          handle?: string | null;
          email?: string | null;
          avatar_url?: string | null;
          total_xp?: number;
          current_streak?: number;
          longest_streak?: number;
          last_checkin_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      targets: {
        Row: {
          id: string;
          user_id: string;
          week_start: string;
          goal_lectures: number;
          goal_new_subjects: number;
          goal_buildings: number;
          completed_lectures: number;
          completed_new_subjects: number;
          completed_buildings: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          week_start: string;
          goal_lectures?: number;
          goal_new_subjects?: number;
          goal_buildings?: number;
          completed_lectures?: number;
          completed_new_subjects?: number;
          completed_buildings?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          week_start?: string;
          goal_lectures?: number;
          goal_new_subjects?: number;
          goal_buildings?: number;
          completed_lectures?: number;
          completed_new_subjects?: number;
          completed_buildings?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      checkins: {
        Row: {
          id: string;
          user_id: string;
          meeting_id: string;
          checked_in_at: string;
          xp_awarded: number;
          xp_breakdown: Json | null;
          location_lat: number | null;
          location_lng: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          meeting_id: string;
          checked_in_at?: string;
          xp_awarded?: number;
          xp_breakdown?: Json | null;
          location_lat?: number | null;
          location_lng?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          meeting_id?: string;
          checked_in_at?: string;
          xp_awarded?: number;
          xp_breakdown?: Json | null;
          location_lat?: number | null;
          location_lng?: number | null;
          created_at?: string;
        };
      };
      hidden_meetings: {
        Row: {
          id: string;
          user_id: string;
          meeting_id: string;
          reason: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          meeting_id: string;
          reason?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          meeting_id?: string;
          reason?: string | null;
          created_at?: string;
        };
      };
      badges: {
        Row: {
          id: string;
          user_id: string;
          badge_type: string;
          earned_at: string;
          metadata: Json | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_type: string;
          earned_at?: string;
          metadata?: Json | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_type?: string;
          earned_at?: string;
          metadata?: Json | null;
        };
      };
      user_subjects: {
        Row: {
          id: string;
          user_id: string;
          subject: string;
          first_visited_at: string;
          visit_count: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject: string;
          first_visited_at?: string;
          visit_count?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          subject?: string;
          first_visited_at?: string;
          visit_count?: number;
        };
      };
      user_buildings: {
        Row: {
          id: string;
          user_id: string;
          building: string;
          first_visited_at: string;
          visit_count: number;
        };
        Insert: {
          id?: string;
          user_id: string;
          building: string;
          first_visited_at?: string;
          visit_count?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          building?: string;
          first_visited_at?: string;
          visit_count?: number;
        };
      };
      ingestion_log: {
        Row: {
          id: string;
          term_code: string;
          started_at: string;
          completed_at: string | null;
          courses_processed: number;
          meetings_processed: number;
          status: string;
          error_message: string | null;
          metadata: Json | null;
        };
        Insert: {
          id?: string;
          term_code: string;
          started_at?: string;
          completed_at?: string | null;
          courses_processed?: number;
          meetings_processed?: number;
          status?: string;
          error_message?: string | null;
          metadata?: Json | null;
        };
        Update: {
          id?: string;
          term_code?: string;
          started_at?: string;
          completed_at?: string | null;
          courses_processed?: number;
          meetings_processed?: number;
          status?: string;
          error_message?: string | null;
          metadata?: Json | null;
        };
      };
    };
    Functions: {
      get_week_start: {
        Args: { d?: string };
        Returns: string;
      };
      day_pattern_matches: {
        Args: { pattern: string; check_dow: number };
        Returns: boolean;
      };
      seat_likelihood: {
        Args: { capacity: number; enrolled: number };
        Returns: number;
      };
      calculate_checkin_xp: {
        Args: { p_user_id: string; p_meeting_id: string };
        Returns: Json;
      };
      process_checkin: {
        Args: {
          p_user_id: string;
          p_meeting_id: string;
          p_lat?: number | null;
          p_lng?: number | null;
        };
        Returns: Json;
      };
      get_meetings_now: {
        Args: {
          p_user_id?: string | null;
          p_subjects?: string[] | null;
          p_components?: string[] | null;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: {
          id: string;
          course_id: string;
          component: string;
          section: string | null;
          time_start: string;
          time_end: string;
          location_name: string | null;
          building: string | null;
          room: string | null;
          capacity: number;
          enrolled: number;
          instructor: string | null;
          subject: string;
          catalog_number: string;
          title: string;
          seat_likelihood: number;
          minutes_remaining: number;
        }[];
      };
      get_meetings_soon: {
        Args: {
          p_user_id?: string | null;
          p_minutes?: number;
          p_subjects?: string[] | null;
          p_components?: string[] | null;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: {
          id: string;
          course_id: string;
          component: string;
          section: string | null;
          time_start: string;
          time_end: string;
          location_name: string | null;
          building: string | null;
          room: string | null;
          capacity: number;
          enrolled: number;
          instructor: string | null;
          subject: string;
          catalog_number: string;
          title: string;
          seat_likelihood: number;
          minutes_until_start: number;
        }[];
      };
    };
  };
}

// Convenience types
export type Course = Database["public"]["Tables"]["courses"]["Row"];
export type Meeting = Database["public"]["Tables"]["meetings"]["Row"];
export type User = Database["public"]["Tables"]["users"]["Row"];
export type Target = Database["public"]["Tables"]["targets"]["Row"];
export type Checkin = Database["public"]["Tables"]["checkins"]["Row"];
export type Badge = Database["public"]["Tables"]["badges"]["Row"];

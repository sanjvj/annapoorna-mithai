export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      addresses: {
        Row: {
          city: string;
          country: string;
          created_at: string;
          id: string;
          is_default: boolean;
          label: string;
          line1: string;
          line2: string | null;
          phone: string;
          pincode: string;
          recipient_name: string;
          state: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          city: string;
          country?: string;
          created_at?: string;
          id?: string;
          is_default?: boolean;
          label?: string;
          line1: string;
          line2?: string | null;
          phone: string;
          pincode: string;
          recipient_name: string;
          state: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          city?: string;
          country?: string;
          created_at?: string;
          id?: string;
          is_default?: boolean;
          label?: string;
          line1?: string;
          line2?: string | null;
          phone?: string;
          pincode?: string;
          recipient_name?: string;
          state?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      badges: {
        Row: {
          code: string;
          created_at: string;
          criteria: Json;
          description: string;
          icon: string;
          name: string;
          sort_order: number;
        };
        Insert: {
          code: string;
          created_at?: string;
          criteria?: Json;
          description: string;
          icon: string;
          name: string;
          sort_order?: number;
        };
        Update: {
          code?: string;
          created_at?: string;
          criteria?: Json;
          description?: string;
          icon?: string;
          name?: string;
          sort_order?: number;
        };
        Relationships: [];
      };
      corporate_inquiries: {
        Row: {
          budget_range: string | null;
          company_name: string;
          contact_name: string;
          created_at: string;
          email: string;
          employees_count: string | null;
          id: string;
          message: string | null;
          occasion: string | null;
          phone: string | null;
          status: string;
          updated_at: string;
          user_id: string | null;
        };
        Insert: {
          budget_range?: string | null;
          company_name: string;
          contact_name: string;
          created_at?: string;
          email: string;
          employees_count?: string | null;
          id?: string;
          message?: string | null;
          occasion?: string | null;
          phone?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Update: {
          budget_range?: string | null;
          company_name?: string;
          contact_name?: string;
          created_at?: string;
          email?: string;
          employees_count?: string | null;
          id?: string;
          message?: string | null;
          occasion?: string | null;
          phone?: string | null;
          status?: string;
          updated_at?: string;
          user_id?: string | null;
        };
        Relationships: [];
      };
      festival_reminders: {
        Row: {
          code: string;
          created_at: string;
          date: string;
          description: string | null;
          id: string;
          image_url: string | null;
          name: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          date: string;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          name: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          date?: string;
          description?: string | null;
          id?: string;
          image_url?: string | null;
          name?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      gift_occasions: {
        Row: {
          created_at: string;
          event_date: string;
          id: string;
          is_active: boolean;
          notes: string | null;
          occasion: string;
          recipient_name: string;
          relationship: string | null;
          remind_days_before: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          event_date: string;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          occasion: string;
          recipient_name: string;
          relationship?: string | null;
          remind_days_before?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          event_date?: string;
          id?: string;
          is_active?: boolean;
          notes?: string | null;
          occasion?: string;
          recipient_name?: string;
          relationship?: string | null;
          remind_days_before?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      loyalty_accounts: {
        Row: {
          created_at: string;
          lifetime_points: number;
          points_balance: number;
          tier: Database["public"]["Enums"]["loyalty_tier"];
          tier_updated_at: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          lifetime_points?: number;
          points_balance?: number;
          tier?: Database["public"]["Enums"]["loyalty_tier"];
          tier_updated_at?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          lifetime_points?: number;
          points_balance?: number;
          tier?: Database["public"]["Enums"]["loyalty_tier"];
          tier_updated_at?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      loyalty_transactions: {
        Row: {
          created_at: string;
          id: string;
          metadata: Json;
          points: number;
          reason: Database["public"]["Enums"]["loyalty_reason"];
          reference_id: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          metadata?: Json;
          points: number;
          reason: Database["public"]["Enums"]["loyalty_reason"];
          reference_id?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          metadata?: Json;
          points?: number;
          reason?: Database["public"]["Enums"]["loyalty_reason"];
          reference_id?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          allergens: string[];
          anniversary: string | null;
          consent_updated_at: string | null;
          created_at: string;
          date_of_birth: string | null;
          dietary_flags: string[];
          full_name: string | null;
          gst_company_name: string | null;
          gst_number: string | null;
          id: string;
          marketing_consent: boolean;
          marketing_email: boolean;
          marketing_sms: boolean;
          marketing_whatsapp: boolean;
          phone: string | null;
          taste_profile: Json | null;
          taste_profile_completed_at: string | null;
          updated_at: string;
        };
        Insert: {
          allergens?: string[];
          anniversary?: string | null;
          consent_updated_at?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          dietary_flags?: string[];
          full_name?: string | null;
          gst_company_name?: string | null;
          gst_number?: string | null;
          id: string;
          marketing_consent?: boolean;
          marketing_email?: boolean;
          marketing_sms?: boolean;
          marketing_whatsapp?: boolean;
          phone?: string | null;
          taste_profile?: Json | null;
          taste_profile_completed_at?: string | null;
          updated_at?: string;
        };
        Update: {
          allergens?: string[];
          anniversary?: string | null;
          consent_updated_at?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          dietary_flags?: string[];
          full_name?: string | null;
          gst_company_name?: string | null;
          gst_number?: string | null;
          id?: string;
          marketing_consent?: boolean;
          marketing_email?: boolean;
          marketing_sms?: boolean;
          marketing_whatsapp?: boolean;
          phone?: string | null;
          taste_profile?: Json | null;
          taste_profile_completed_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      recently_viewed: {
        Row: {
          id: string;
          product_handle: string;
          user_id: string;
          viewed_at: string;
        };
        Insert: {
          id?: string;
          product_handle: string;
          user_id: string;
          viewed_at?: string;
        };
        Update: {
          id?: string;
          product_handle?: string;
          user_id?: string;
          viewed_at?: string;
        };
        Relationships: [];
      };
      recipients: {
        Row: {
          address_line1: string;
          address_line2: string | null;
          city: string;
          created_at: string;
          full_name: string;
          id: string;
          is_default: boolean;
          label: string | null;
          phone: string | null;
          pincode: string;
          state: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          address_line1: string;
          address_line2?: string | null;
          city: string;
          created_at?: string;
          full_name: string;
          id?: string;
          is_default?: boolean;
          label?: string | null;
          phone?: string | null;
          pincode: string;
          state: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          address_line1?: string;
          address_line2?: string | null;
          city?: string;
          created_at?: string;
          full_name?: string;
          id?: string;
          is_default?: boolean;
          label?: string | null;
          phone?: string | null;
          pincode?: string;
          state?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      referral_redemptions: {
        Row: {
          id: string;
          points_awarded: number;
          redeemed_at: string;
          referred_user_id: string;
          referrer_id: string;
        };
        Insert: {
          id?: string;
          points_awarded?: number;
          redeemed_at?: string;
          referred_user_id: string;
          referrer_id: string;
        };
        Update: {
          id?: string;
          points_awarded?: number;
          redeemed_at?: string;
          referred_user_id?: string;
          referrer_id?: string;
        };
        Relationships: [];
      };
      referrals: {
        Row: {
          code: string;
          created_at: string;
          id: string;
          referrer_id: string;
        };
        Insert: {
          code: string;
          created_at?: string;
          id?: string;
          referrer_id: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          id?: string;
          referrer_id?: string;
        };
        Relationships: [];
      };
      reorder_reminders: {
        Row: {
          created_at: string;
          id: string;
          interval_days: number;
          is_active: boolean;
          next_remind_at: string;
          product_handle: string;
          product_title: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          interval_days: number;
          is_active?: boolean;
          next_remind_at: string;
          product_handle: string;
          product_title?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          interval_days?: number;
          is_active?: boolean;
          next_remind_at?: string;
          product_handle?: string;
          product_title?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      review_votes: {
        Row: {
          created_at: string;
          id: string;
          review_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          review_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          review_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "review_votes_review_id_fkey";
            columns: ["review_id"];
            isOneToOne: false;
            referencedRelation: "reviews";
            referencedColumns: ["id"];
          },
        ];
      };
      reviews: {
        Row: {
          body: string | null;
          created_at: string;
          helpful_count: number;
          id: string;
          is_approved: boolean;
          product_handle: string;
          rating: number;
          title: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          body?: string | null;
          created_at?: string;
          helpful_count?: number;
          id?: string;
          is_approved?: boolean;
          product_handle: string;
          rating: number;
          title?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          helpful_count?: number;
          id?: string;
          is_approved?: boolean;
          product_handle?: string;
          rating?: number;
          title?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      subscription_deliveries: {
        Row: {
          created_at: string;
          id: string;
          notes: string | null;
          scheduled_for: string;
          shopify_order_id: string | null;
          status: Database["public"]["Enums"]["delivery_status"];
          subscription_id: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          scheduled_for: string;
          shopify_order_id?: string | null;
          status?: Database["public"]["Enums"]["delivery_status"];
          subscription_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          notes?: string | null;
          scheduled_for?: string;
          shopify_order_id?: string | null;
          status?: Database["public"]["Enums"]["delivery_status"];
          subscription_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscription_deliveries_subscription_id_fkey";
            columns: ["subscription_id"];
            isOneToOne: false;
            referencedRelation: "subscriptions";
            referencedColumns: ["id"];
          },
        ];
      };
      subscription_plans: {
        Row: {
          cadence: Database["public"]["Enums"]["subscription_cadence"];
          code: string;
          created_at: string;
          description: string;
          discount_pct: number;
          image_url: string | null;
          is_active: boolean;
          name: string;
          price_inr: number;
          sort_order: number;
        };
        Insert: {
          cadence: Database["public"]["Enums"]["subscription_cadence"];
          code: string;
          created_at?: string;
          description: string;
          discount_pct?: number;
          image_url?: string | null;
          is_active?: boolean;
          name: string;
          price_inr: number;
          sort_order?: number;
        };
        Update: {
          cadence?: Database["public"]["Enums"]["subscription_cadence"];
          code?: string;
          created_at?: string;
          description?: string;
          discount_pct?: number;
          image_url?: string | null;
          is_active?: boolean;
          name?: string;
          price_inr?: number;
          sort_order?: number;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          address_id: string | null;
          cancelled_at: string | null;
          created_at: string;
          id: string;
          metadata: Json;
          next_delivery_date: string | null;
          plan_code: string;
          started_at: string | null;
          status: Database["public"]["Enums"]["subscription_status"];
          updated_at: string;
          user_id: string;
        };
        Insert: {
          address_id?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json;
          next_delivery_date?: string | null;
          plan_code: string;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["subscription_status"];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          address_id?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          id?: string;
          metadata?: Json;
          next_delivery_date?: string | null;
          plan_code?: string;
          started_at?: string | null;
          status?: Database["public"]["Enums"]["subscription_status"];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "subscriptions_address_id_fkey";
            columns: ["address_id"];
            isOneToOne: false;
            referencedRelation: "addresses";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "subscriptions_plan_code_fkey";
            columns: ["plan_code"];
            isOneToOne: false;
            referencedRelation: "subscription_plans";
            referencedColumns: ["code"];
          },
        ];
      };
      user_badges: {
        Row: {
          badge_code: string;
          earned_at: string;
          id: string;
          user_id: string;
        };
        Insert: {
          badge_code: string;
          earned_at?: string;
          id?: string;
          user_id: string;
        };
        Update: {
          badge_code?: string;
          earned_at?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_code_fkey";
            columns: ["badge_code"];
            isOneToOne: false;
            referencedRelation: "badges";
            referencedColumns: ["code"];
          },
        ];
      };
      wishlist_items: {
        Row: {
          created_at: string;
          id: string;
          product_handle: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          product_handle: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          product_handle?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      apply_loyalty_transaction: {
        Args: {
          _metadata?: Json;
          _points: number;
          _reason: Database["public"]["Enums"]["loyalty_reason"];
          _reference_id?: string;
          _user_id: string;
        };
        Returns: {
          created_at: string;
          lifetime_points: number;
          points_balance: number;
          tier: Database["public"]["Enums"]["loyalty_tier"];
          tier_updated_at: string;
          updated_at: string;
          user_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "loyalty_accounts";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      compute_loyalty_tier: {
        Args: { _lifetime: number };
        Returns: Database["public"]["Enums"]["loyalty_tier"];
      };
      generate_referral_code: { Args: never; Returns: string };
      lookup_referral_code: {
        Args: { _code: string };
        Returns: {
          code: string;
          is_valid: boolean;
        }[];
      };
    };
    Enums: {
      delivery_status: "scheduled" | "fulfilled" | "skipped";
      loyalty_reason:
        | "signup_bonus"
        | "birthday"
        | "referral"
        | "review"
        | "purchase"
        | "redemption"
        | "manual_adjustment";
      loyalty_tier: "bronze" | "silver" | "gold" | "platinum";
      subscription_cadence: "monthly" | "quarterly";
      subscription_status: "pending" | "active" | "paused" | "cancelled";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      delivery_status: ["scheduled", "fulfilled", "skipped"],
      loyalty_reason: [
        "signup_bonus",
        "birthday",
        "referral",
        "review",
        "purchase",
        "redemption",
        "manual_adjustment",
      ],
      loyalty_tier: ["bronze", "silver", "gold", "platinum"],
      subscription_cadence: ["monthly", "quarterly"],
      subscription_status: ["pending", "active", "paused", "cancelled"],
    },
  },
} as const;

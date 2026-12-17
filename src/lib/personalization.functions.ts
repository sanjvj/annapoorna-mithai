import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

export interface FestivalDTO {
  code: string;
  name: string;
  date: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
}

export interface TasteProfile {
  sweetness: number; // 1..5
  spice: number; // 1..5
  favorite_regions: string[];
  favorite_categories: string[];
}

export interface TasteProfileResult {
  taste_profile: TasteProfile | null;
  dietary_flags: string[];
  allergens: string[];
  completed_at: string | null;
}

export interface ReorderReminderDTO {
  id: string;
  product_handle: string;
  product_title: string | null;
  interval_days: number;
  next_remind_at: string;
  is_active: boolean;
}

function publicClient() {
  return createClient<Database>(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

export const listFestivals = createServerFn({ method: "GET" }).handler(
  async (): Promise<FestivalDTO[]> => {
    const sb = publicClient();
    const today = new Date().toISOString().slice(0, 10);
    const { data, error } = await (sb.from("festival_reminders" as any) as any)
      .select("code, name, date, description, image_url, sort_order")
      .gte("date", today)
      .order("date");
    if (error) throw new Error(error.message);
    return (data ?? []) as FestivalDTO[];
  },
);

export const getTasteProfile = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<TasteProfileResult> => {
    const { supabase, userId } = context;
    const { data, error } = await (supabase.from("profiles") as any)
      .select("taste_profile, dietary_flags, allergens, taste_profile_completed_at")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return {
      taste_profile: (data?.taste_profile ?? null) as TasteProfile | null,
      dietary_flags: (data?.dietary_flags ?? []) as string[],
      allergens: (data?.allergens ?? []) as string[],
      completed_at: (data?.taste_profile_completed_at ?? null) as string | null,
    };
  });

const tasteSchema = z.object({
  taste_profile: z.object({
    sweetness: z.number().min(1).max(5),
    spice: z.number().min(1).max(5),
    favorite_regions: z.array(z.string()).max(20),
    favorite_categories: z.array(z.string()).max(20),
  }),
  dietary_flags: z.array(z.string()).max(20),
  allergens: z.array(z.string()).max(20),
});

export const updateTasteProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => tasteSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    // Check existing completion to award one-time bonus
    const { data: existing } = await (supabase.from("profiles") as any)
      .select("taste_profile_completed_at")
      .eq("id", userId)
      .maybeSingle();
    const firstTime = !existing?.taste_profile_completed_at;

    const { error } = await (supabase.from("profiles") as any)
      .update({
        taste_profile: data.taste_profile,
        dietary_flags: data.dietary_flags,
        allergens: data.allergens,
        taste_profile_completed_at:
          existing?.taste_profile_completed_at ?? new Date().toISOString(),
      })
      .eq("id", userId);
    if (error) throw new Error(error.message);

    let awarded = false;
    if (firstTime) {
      try {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        await supabaseAdmin.rpc("apply_loyalty_transaction", {
          _user_id: userId,
          _points: 75,
          _reason: "manual_adjustment",
          _reference_id: "taste_profile",
          _metadata: { source: "taste_profile_complete" },
        });
        awarded = true;
      } catch (e) {
        console.error("taste profile loyalty award failed", e);
      }
    }
    return { ok: true, points_awarded: awarded ? 75 : 0 };
  });

const consentSchema = z.object({ consent: z.boolean() });
export const updateMarketingConsent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => consentSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { error } = await (context.supabase.from("profiles") as any)
      .update({ marketing_consent: data.consent, consent_updated_at: new Date().toISOString() })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const viewSchema = z.object({ product_handle: z.string().min(1).max(200) });
export const recordView = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => viewSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await (supabase.from("recently_viewed") as any).upsert(
      { user_id: userId, product_handle: data.product_handle, viewed_at: new Date().toISOString() },
      { onConflict: "user_id,product_handle" },
    );
    // Trim to last 20
    const { data: rows } = await (supabase.from("recently_viewed") as any)
      .select("id, viewed_at")
      .eq("user_id", userId)
      .order("viewed_at", { ascending: false });
    if (rows && rows.length > 20) {
      const extras = rows.slice(20).map((r: any) => r.id);
      await (supabase.from("recently_viewed") as any).delete().in("id", extras);
    }
    return { ok: true };
  });

export const listRecentlyViewed = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<string[]> => {
    const { data, error } = await (context.supabase.from("recently_viewed") as any)
      .select("product_handle, viewed_at")
      .eq("user_id", context.userId)
      .order("viewed_at", { ascending: false })
      .limit(12);
    if (error) throw new Error(error.message);
    return ((data ?? []) as any[]).map((r) => r.product_handle as string);
  });

export const listReorderReminders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ReorderReminderDTO[]> => {
    const { data, error } = await (context.supabase.from("reorder_reminders") as any)
      .select("id, product_handle, product_title, interval_days, next_remind_at, is_active")
      .eq("user_id", context.userId)
      .order("next_remind_at");
    if (error) throw new Error(error.message);
    return (data ?? []) as ReorderReminderDTO[];
  });

const upsertReminderSchema = z.object({
  product_handle: z.string().min(1),
  product_title: z.string().nullable().optional(),
  interval_days: z.number().int().min(7).max(365),
  is_active: z.boolean().optional(),
});

export const upsertReorderReminder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => upsertReminderSchema.parse(i))
  .handler(async ({ data, context }) => {
    const next = new Date(Date.now() + data.interval_days * 24 * 60 * 60 * 1000).toISOString();
    const { error } = await (context.supabase.from("reorder_reminders") as any).upsert(
      {
        user_id: context.userId,
        product_handle: data.product_handle,
        product_title: data.product_title ?? null,
        interval_days: data.interval_days,
        next_remind_at: next,
        is_active: data.is_active ?? true,
      },
      { onConflict: "user_id,product_handle" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const idSchema = z.object({ id: z.string().uuid() });
export const deleteReorderReminder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => idSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { error } = await (context.supabase.from("reorder_reminders") as any)
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

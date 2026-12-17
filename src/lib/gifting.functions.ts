import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface OccasionDTO {
  id: string;
  recipient_name: string;
  relationship: string | null;
  occasion: string;
  event_date: string;
  notes: string | null;
  remind_days_before: number;
  is_active: boolean;
}

export interface RecipientDTO {
  id: string;
  label: string | null;
  full_name: string;
  phone: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

export const listOccasions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<OccasionDTO[]> => {
    const { data, error } = await context.supabase
      .from("gift_occasions")
      .select(
        "id, recipient_name, relationship, occasion, event_date, notes, remind_days_before, is_active",
      )
      .eq("user_id", context.userId)
      .order("event_date", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as OccasionDTO[];
  });

const occasionSchema = z.object({
  id: z.string().uuid().optional(),
  recipient_name: z.string().trim().min(1).max(120),
  relationship: z.string().trim().max(60).optional(),
  occasion: z.string().trim().min(1).max(60),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().trim().max(500).optional(),
  remind_days_before: z.number().int().min(0).max(60).default(7),
  is_active: z.boolean().default(true),
});

export const upsertOccasion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => occasionSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const payload = {
      user_id: userId,
      recipient_name: data.recipient_name,
      relationship: data.relationship ?? null,
      occasion: data.occasion,
      event_date: data.event_date,
      notes: data.notes ?? null,
      remind_days_before: data.remind_days_before,
      is_active: data.is_active,
    };
    if (data.id) {
      const { error } = await supabase
        .from("gift_occasions")
        .update(payload)
        .eq("id", data.id)
        .eq("user_id", userId);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }
    const { data: created, error } = await supabase
      .from("gift_occasions")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: created.id };
  });

const idSchema = z.object({ id: z.string().uuid() });

export const deleteOccasion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => idSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("gift_occasions")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Recipients (address book)
export const listRecipients = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<RecipientDTO[]> => {
    const { data, error } = await context.supabase
      .from("recipients")
      .select(
        "id, label, full_name, phone, address_line1, address_line2, city, state, pincode, is_default",
      )
      .eq("user_id", context.userId)
      .order("is_default", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as RecipientDTO[];
  });

const recipientSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().max(60).optional(),
  full_name: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(20).optional(),
  address_line1: z.string().trim().min(1).max(200),
  address_line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  pincode: z.string().trim().min(4).max(12),
  is_default: z.boolean().default(false),
});

export const upsertRecipient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => recipientSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    if (data.is_default) {
      await supabase.from("recipients").update({ is_default: false }).eq("user_id", userId);
    }
    const payload = {
      user_id: userId,
      label: data.label ?? null,
      full_name: data.full_name,
      phone: data.phone ?? null,
      address_line1: data.address_line1,
      address_line2: data.address_line2 ?? null,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      is_default: data.is_default,
    };
    if (data.id) {
      const { error } = await supabase
        .from("recipients")
        .update(payload)
        .eq("id", data.id)
        .eq("user_id", userId);
      if (error) throw new Error(error.message);
      return { id: data.id };
    }
    const { data: created, error } = await supabase
      .from("recipients")
      .insert(payload)
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: created.id };
  });

export const deleteRecipient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => idSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("recipients")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

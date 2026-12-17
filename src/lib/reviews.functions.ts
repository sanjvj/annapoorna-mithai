import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

export interface ReviewDTO {
  id: string;
  product_handle: string;
  rating: number;
  title: string | null;
  body: string | null;
  helpful_count: number;
  created_at: string;
  author_name: string | null;
}

export interface ReviewsResult {
  reviews: ReviewDTO[];
  avg_rating: number;
  count: number;
}

const handleSchema = z.object({ product_handle: z.string().min(1).max(200) });

export const listProductReviews = createServerFn({ method: "GET" })
  .inputValidator((i: unknown) => handleSchema.parse(i))
  .handler(async ({ data }): Promise<ReviewsResult> => {
    const sb = createClient<Database>(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_PUBLISHABLE_KEY!,
      { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
    );
    const { data: rows, error } = await sb
      .from("reviews")
      .select("id, product_handle, rating, title, body, helpful_count, created_at")
      .eq("product_handle", data.product_handle)
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);

    const reviews = (rows ?? []) as Omit<ReviewDTO, "author_name">[];
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    return {
      reviews: reviews.map((r) => ({ ...r, author_name: null })),
      avg_rating: Math.round(avg * 10) / 10,
      count: reviews.length,
    };
  });

const submitSchema = z.object({
  product_handle: z.string().min(1).max(200),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().max(2000).optional(),
});

export const submitReview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => submitSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase.from("reviews").upsert(
      {
        user_id: userId,
        product_handle: data.product_handle,
        rating: data.rating,
        title: data.title ?? null,
        body: data.body ?? null,
      },
      { onConflict: "user_id,product_handle" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const voteSchema = z.object({ review_id: z.string().uuid() });

export const voteHelpful = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => voteSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error: voteErr } = await supabase
      .from("review_votes")
      .insert({ user_id: userId, review_id: data.review_id });
    if (voteErr) {
      // Already voted — unique violation
      return { ok: false, already_voted: true };
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row } = await supabaseAdmin
      .from("reviews")
      .select("helpful_count")
      .eq("id", data.review_id)
      .maybeSingle();
    if (row) {
      await supabaseAdmin
        .from("reviews")
        .update({ helpful_count: (row.helpful_count ?? 0) + 1 })
        .eq("id", data.review_id);
    }
    return { ok: true };
  });

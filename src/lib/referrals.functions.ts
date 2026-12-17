import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const REFERRER_BONUS = 250;
const REFERRED_BONUS = 100;

export interface ReferralInfo {
  code: string;
  total_redemptions: number;
  total_points: number;
}

export const getMyReferral = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ReferralInfo> => {
    const { supabase, userId } = context;
    let { data: row } = await supabase
      .from("referrals")
      .select("code")
      .eq("referrer_id", userId)
      .maybeSingle();

    if (!row) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: gen } = await supabaseAdmin.rpc("generate_referral_code");
      const code = gen as string;
      const { data: inserted, error } = await supabaseAdmin
        .from("referrals")
        .insert({ referrer_id: userId, code })
        .select("code")
        .single();
      if (error) throw new Error(error.message);
      row = inserted;
    }

    const { data: redemptions } = await supabase
      .from("referral_redemptions")
      .select("points_awarded")
      .eq("referrer_id", userId);

    const total_redemptions = redemptions?.length ?? 0;
    const total_points = (redemptions ?? []).reduce((s, r) => s + (r.points_awarded ?? 0), 0);

    return { code: row!.code, total_redemptions, total_points };
  });

const redeemSchema = z.object({ code: z.string().trim().min(4).max(16).toUpperCase() });

export const redeemReferral = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => redeemSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { userId } = context;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Already redeemed?
    const { data: existing } = await supabaseAdmin
      .from("referral_redemptions")
      .select("id")
      .eq("referred_user_id", userId)
      .maybeSingle();
    if (existing) return { ok: false, reason: "already_redeemed" as const };

    // Find referrer
    const { data: ref } = await supabaseAdmin
      .from("referrals")
      .select("referrer_id")
      .eq("code", data.code)
      .maybeSingle();
    if (!ref) return { ok: false, reason: "invalid_code" as const };
    if (ref.referrer_id === userId) return { ok: false, reason: "self_referral" as const };

    const { error: insertErr } = await supabaseAdmin.from("referral_redemptions").insert({
      referrer_id: ref.referrer_id,
      referred_user_id: userId,
      points_awarded: REFERRER_BONUS,
    });
    if (insertErr) return { ok: false, reason: "already_redeemed" as const };

    // Award points to both sides
    try {
      await supabaseAdmin.rpc("apply_loyalty_transaction", {
        _user_id: ref.referrer_id,
        _points: REFERRER_BONUS,
        _reason: "manual_adjustment",
        _reference_id: userId,
        _metadata: { source: "referral_referrer", code: data.code },
      });
      await supabaseAdmin.rpc("apply_loyalty_transaction", {
        _user_id: userId,
        _points: REFERRED_BONUS,
        _reason: "manual_adjustment",
        _reference_id: ref.referrer_id,
        _metadata: { source: "referral_referred", code: data.code },
      });
    } catch (e) {
      console.error("referral loyalty award failed", e);
    }

    return { ok: true, points_earned: REFERRED_BONUS };
  });

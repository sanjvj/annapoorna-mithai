import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface LoyaltyAccountDTO {
  user_id: string;
  points_balance: number;
  lifetime_points: number;
  tier: "bronze" | "silver" | "gold" | "platinum";
  tier_updated_at: string;
}
export interface LoyaltyTxDTO {
  id: string;
  points: number;
  reason: string;
  created_at: string;
  metadata: Record<string, string | number | boolean | null>;
}
export interface BadgeDTO {
  code: string;
  name: string;
  description: string;
  icon: string;
  criteria: Record<string, string | number | boolean | null>;
  earned_at: string | null;
}
export interface LoyaltySnapshot {
  account: LoyaltyAccountDTO;
  transactions: LoyaltyTxDTO[];
  badges: BadgeDTO[];
  signup_bonus_awarded: boolean;
}

const TIER_THRESHOLDS = { bronze: 0, silver: 500, gold: 2000, platinum: 5000 } as const;

async function ensureAccount(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin
    .from("loyalty_accounts")
    .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });
}

async function evaluateBadges(userId: string, account: LoyaltyAccountDTO) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const toAward: string[] = [];
  // Loyalty Star: Gold tier reached
  if (account.tier === "gold" || account.tier === "platinum") toAward.push("loyalty_star");
  if (toAward.length === 0) return;
  await supabaseAdmin.from("user_badges").upsert(
    toAward.map((badge_code) => ({ user_id: userId, badge_code })),
    {
      onConflict: "user_id,badge_code",
      ignoreDuplicates: true,
    },
  );
}

export const getMyLoyalty = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<LoyaltySnapshot> => {
    const userId = context.userId;
    await ensureAccount(userId);

    const { supabase } = context;
    const [{ data: account }, { data: txs }, { data: catalog }, { data: earned }] =
      await Promise.all([
        supabase.from("loyalty_accounts").select("*").eq("user_id", userId).maybeSingle(),
        supabase
          .from("loyalty_transactions")
          .select("id, points, reason, created_at, metadata")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(25),
        supabase.from("badges").select("*").order("sort_order"),
        supabase.from("user_badges").select("badge_code, earned_at").eq("user_id", userId),
      ]);

    const acct = (account ?? {
      user_id: userId,
      points_balance: 0,
      lifetime_points: 0,
      tier: "bronze",
      tier_updated_at: new Date().toISOString(),
    }) as LoyaltyAccountDTO;

    await evaluateBadges(userId, acct);
    const { data: earnedAfter } = await supabase
      .from("user_badges")
      .select("badge_code, earned_at")
      .eq("user_id", userId);
    const earnedMap = new Map<string, string>(
      (earnedAfter ?? earned ?? []).map((b) => [b.badge_code, b.earned_at]),
    );

    const badges: BadgeDTO[] = (catalog ?? []).map((b) => ({
      code: b.code,
      name: b.name,
      description: b.description,
      icon: b.icon,
      criteria: (b.criteria as Record<string, string | number | boolean | null>) ?? {},
      earned_at: earnedMap.get(b.code) ?? null,
    }));

    const signupAwarded = (txs ?? []).some((t) => t.reason === "signup_bonus");

    return {
      account: acct,
      transactions: (txs ?? []) as LoyaltyTxDTO[],
      badges,
      signup_bonus_awarded: signupAwarded,
    };
  });

export const claimSignupBonus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const userId = context.userId;
    const { supabase } = context;
    const { data: existing } = await supabase
      .from("loyalty_transactions")
      .select("id")
      .eq("user_id", userId)
      .eq("reason", "signup_bonus")
      .maybeSingle();
    if (existing) return { awarded: false };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("apply_loyalty_transaction", {
      _user_id: userId,
      _points: 100,
      _reason: "signup_bonus",
      _reference_id: undefined,
      _metadata: {},
    });
    if (error) throw new Error(error.message);
    return { awarded: true };
  });

export const claimBirthdayBonus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const userId = context.userId;
    const { supabase } = context;
    const { data: profile } = await supabase
      .from("profiles")
      .select("date_of_birth")
      .eq("id", userId)
      .maybeSingle();
    if (!profile?.date_of_birth) return { awarded: false, reason: "no_dob" as const };

    const dob = new Date(profile.date_of_birth);
    const today = new Date();
    if (dob.getUTCMonth() !== today.getUTCMonth() || dob.getUTCDate() !== today.getUTCDate()) {
      return { awarded: false, reason: "not_birthday" as const };
    }
    const yearKey = String(today.getUTCFullYear());
    const { data: existing } = await supabase
      .from("loyalty_transactions")
      .select("id")
      .eq("user_id", userId)
      .eq("reason", "birthday")
      .eq("reference_id", yearKey)
      .maybeSingle();
    if (existing) return { awarded: false, reason: "already_claimed" as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("apply_loyalty_transaction", {
      _user_id: userId,
      _points: 250,
      _reason: "birthday",
      _reference_id: yearKey,
      _metadata: {},
    });
    if (error) throw new Error(error.message);
    return { awarded: true, reason: "ok" as const };
  });

const redeemSchema = z.object({ points: z.number().int().positive().max(10000) });

export const redeemPoints = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => redeemSchema.parse(input))
  .handler(async ({ data, context }) => {
    const userId = context.userId;
    if (data.points % 100 !== 0) throw new Error("Redeem in multiples of 100 points");
    const { supabase } = context;
    const { data: acct } = await supabase
      .from("loyalty_accounts")
      .select("points_balance")
      .eq("user_id", userId)
      .maybeSingle();
    if (!acct || acct.points_balance < data.points) throw new Error("Insufficient points balance");

    const code = `MITHAI-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const inrValue = (data.points / 100) * 50;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("apply_loyalty_transaction", {
      _user_id: userId,
      _points: -data.points,
      _reason: "redemption",
      _reference_id: code,
      _metadata: { code, inr_value: inrValue },
    });
    if (error) throw new Error(error.message);
    return { code, inrValue };
  });

export const TIERS = TIER_THRESHOLDS;

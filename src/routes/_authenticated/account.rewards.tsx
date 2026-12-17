import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Gift, TrendingUp } from "lucide-react";
import {
  getMyLoyalty,
  claimSignupBonus,
  claimBirthdayBonus,
  redeemPoints,
  type LoyaltySnapshot,
} from "@/lib/loyalty.functions";

export const Route = createFileRoute("/_authenticated/account/rewards")({
  component: RewardsPage,
});

const TIER_ORDER = ["bronze", "silver", "gold", "platinum"] as const;
const TIER_THRESHOLDS: Record<string, number> = {
  bronze: 0,
  silver: 500,
  gold: 2000,
  platinum: 5000,
};
const TIER_LABEL: Record<string, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
};
const REASON_LABEL: Record<string, string> = {
  signup_bonus: "Welcome bonus",
  birthday: "Birthday bonus",
  referral: "Referral",
  review: "Review",
  purchase: "Purchase",
  redemption: "Redeemed for discount",
  manual_adjustment: "Adjustment",
};

function RewardsPage() {
  const loyaltyFn = useServerFn(getMyLoyalty);
  const signupFn = useServerFn(claimSignupBonus);
  const birthdayFn = useServerFn(claimBirthdayBonus);
  const redeemFn = useServerFn(redeemPoints);
  const qc = useQueryClient();
  const [redeemCode, setRedeemCode] = useState<{ code: string; inrValue: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({ queryKey: ["loyalty"], queryFn: () => loyaltyFn() });

  const claimSignup = useMutation({
    mutationFn: () => signupFn(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["loyalty"] }),
  });
  const claimBirthday = useMutation({
    mutationFn: () => birthdayFn(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["loyalty"] }),
  });
  const redeem = useMutation({
    mutationFn: (points: number) => redeemFn({ data: { points } }),
    onSuccess: (r) => {
      setRedeemCode(r);
      setError(null);
      qc.invalidateQueries({ queryKey: ["loyalty"] });
    },
    onError: (e: Error) => setError(e.message),
  });

  // Auto-award signup bonus on first visit
  useEffect(() => {
    if (data && !data.signup_bonus_awarded && !claimSignup.isPending) {
      claimSignup.mutate();
    }
  }, [data?.signup_bonus_awarded]);

  if (isLoading || !data)
    return (
      <Card>
        <p>Loading rewards…</p>
      </Card>
    );

  return (
    <RewardsView
      data={data}
      onRedeem={(p) => redeem.mutate(p)}
      onClaimBirthday={() => claimBirthday.mutate()}
      redeemPending={redeem.isPending}
      redeemCode={redeemCode}
      error={error}
    />
  );
}

function RewardsView({
  data,
  onRedeem,
  onClaimBirthday,
  redeemPending,
  redeemCode,
  error,
}: {
  data: LoyaltySnapshot;
  onRedeem: (points: number) => void;
  onClaimBirthday: () => void;
  redeemPending: boolean;
  redeemCode: { code: string; inrValue: number } | null;
  error: string | null;
}) {
  const { account, transactions } = data;
  const tierIdx = TIER_ORDER.indexOf(account.tier);
  const nextTier = TIER_ORDER[tierIdx + 1];
  const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier] : null;
  const progress = nextThreshold
    ? Math.min(100, (account.lifetime_points / nextThreshold) * 100)
    : 100;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {/* Hero card */}
      <div
        style={{
          background: "linear-gradient(135deg, var(--saffron), var(--kumkum))",
          borderRadius: "var(--r)",
          padding: 24,
          color: "var(--white)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            opacity: 0.9,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            fontSize: 12,
          }}
        >
          <Sparkles size={14} /> {TIER_LABEL[account.tier]} member
        </div>
        <h2
          style={{ fontFamily: "var(--font-serif)", fontSize: 40, fontWeight: 700, marginTop: 6 }}
        >
          {account.points_balance}{" "}
          <span style={{ fontSize: 16, fontWeight: 500, opacity: 0.9 }}>Mithai Points</span>
        </h2>
        <p style={{ marginTop: 6, fontSize: 13, opacity: 0.9 }}>
          Lifetime earned: {account.lifetime_points} pts
        </p>
        {nextTier && nextThreshold ? (
          <div style={{ marginTop: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                opacity: 0.9,
              }}
            >
              <span>{TIER_LABEL[account.tier]}</span>
              <span>
                {TIER_LABEL[nextTier]} at {nextThreshold} pts
              </span>
            </div>
            <div
              style={{
                height: 8,
                background: "rgba(255,255,255,0.25)",
                borderRadius: 99,
                marginTop: 6,
                overflow: "hidden",
              }}
            >
              <div style={{ width: `${progress}%`, height: "100%", background: "var(--white)" }} />
            </div>
            <p style={{ marginTop: 8, fontSize: 12, opacity: 0.9 }}>
              {Math.max(0, nextThreshold - account.lifetime_points)} pts to {TIER_LABEL[nextTier]}
            </p>
          </div>
        ) : (
          <p style={{ marginTop: 16, fontSize: 13, opacity: 0.95 }}>
            🏆 You've reached our top tier. Thank you!
          </p>
        )}
      </div>

      {/* Redeem */}
      <div style={card()}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <Gift size={18} color="var(--kumkum)" />
          <h3
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 20,
              fontWeight: 700,
              color: "var(--ink)",
            }}
          >
            Redeem points
          </h3>
        </div>
        <p style={{ fontSize: 13, color: "var(--ink-2)" }}>
          Convert 100 points into ₹50 off your next order.
        </p>
        {redeemCode && (
          <div
            style={{
              marginTop: 12,
              padding: 14,
              background: "var(--mawa)",
              border: "1px dashed var(--kumkum)",
              borderRadius: 10,
            }}
          >
            <p style={{ fontSize: 12, color: "var(--ink-2)" }}>
              Your discount code (₹{redeemCode.inrValue} off)
            </p>
            <p
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 22,
                fontWeight: 700,
                color: "var(--kumkum)",
                letterSpacing: 1,
                marginTop: 4,
              }}
            >
              {redeemCode.code}
            </p>
            <p style={{ fontSize: 11, color: "var(--ink-2)", marginTop: 4 }}>
              Apply at checkout. Single-use.
            </p>
          </div>
        )}
        {error && <p style={{ color: "var(--kumkum)", fontSize: 13, marginTop: 8 }}>{error}</p>}
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          {[100, 200, 500].map((p) => (
            <button
              key={p}
              disabled={redeemPending || account.points_balance < p}
              onClick={() => onRedeem(p)}
              style={{
                padding: "10px 16px",
                borderRadius: 10,
                border: "1px solid var(--line)",
                background: account.points_balance < p ? "var(--mawa)" : "var(--white)",
                color: account.points_balance < p ? "var(--ink-2)" : "var(--ink)",
                fontWeight: 600,
                fontSize: 13,
                cursor: account.points_balance < p ? "not-allowed" : "pointer",
              }}
            >
              {p} pts → ₹{(p / 100) * 50}
            </button>
          ))}
        </div>
      </div>

      {/* Birthday */}
      <div style={card()}>
        <h3
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 18,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          Birthday bonus 🎂
        </h3>
        <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4 }}>
          Get 250 points on your birthday. Add your date of birth in your profile.
        </p>
        <button
          onClick={onClaimBirthday}
          style={{
            marginTop: 10,
            padding: "8px 14px",
            borderRadius: 10,
            border: "1px solid var(--kumkum)",
            background: "var(--white)",
            color: "var(--kumkum)",
            fontWeight: 600,
            fontSize: 13,
            cursor: "pointer",
          }}
        >
          Check today
        </button>
      </div>

      {/* Ledger */}
      <div style={card()}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <TrendingUp size={18} color="var(--kumkum)" />
          <h3
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 20,
              fontWeight: 700,
              color: "var(--ink)",
            }}
          >
            Activity
          </h3>
        </div>
        {transactions.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--ink-2)" }}>No activity yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {transactions.map((tx) => (
              <div
                key={tx.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <div>
                  <p style={{ fontSize: 14, color: "var(--ink)", fontWeight: 500 }}>
                    {REASON_LABEL[tx.reason] ?? tx.reason}
                  </p>
                  <p style={{ fontSize: 12, color: "var(--ink-2)" }}>
                    {new Date(tx.created_at).toLocaleDateString()}
                  </p>
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 16,
                    fontWeight: 700,
                    color: tx.points >= 0 ? "#1f7a3a" : "var(--kumkum)",
                  }}
                >
                  {tx.points >= 0 ? "+" : ""}
                  {tx.points}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function card(extra: React.CSSProperties = {}): React.CSSProperties {
  return {
    background: "var(--white)",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    padding: 20,
    ...extra,
  };
}

function Card({ children }: { children: React.ReactNode }) {
  return <div style={card()}>{children}</div>;
}

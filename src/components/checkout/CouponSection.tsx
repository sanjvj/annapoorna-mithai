import { useState } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { Check, Lock, Sparkles, X } from "lucide-react";
import type { AppliedCoupon, AvailableCoupon } from "@/types/checkout";

interface Props {
  availableCoupons: AvailableCoupon[];
  couponsLoading: boolean;
  appliedCoupon: AppliedCoupon | null;
  couponLoading: boolean;
  couponError: string;
  subtotal: number;
  isMember?: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
}

function getNudge(subtotal: number) {
  if (subtotal < 500) {
    return {
      message: `Add ₹${500 - subtotal} more for FREE delivery`,
      icon: "🚚",
      progress: subtotal / 500,
      progressColor: "var(--saffron)",
    };
  }
  if (subtotal < 800) {
    return {
      message: `🎉 Free delivery unlocked! Add ₹${800 - subtotal} more for 10% off`,
      icon: "🎁",
      progress: subtotal / 800,
      progressColor: "var(--green)",
    };
  }
  if (subtotal < 1000) {
    return {
      message: `Add ₹${1000 - subtotal} more to unlock 15% off with BULK15`,
      icon: "💰",
      progress: subtotal / 1000,
      progressColor: "var(--gold)",
    };
  }
  return {
    message: `✨ You qualify for our best offers! Check below.`,
    icon: "🌟",
    progress: 1,
    progressColor: "var(--kumkum)",
  };
}

export default function CouponSection({
  availableCoupons,
  couponsLoading,
  appliedCoupon,
  couponLoading,
  couponError,
  subtotal,
  isMember = false,
  onApply,
  onRemove,
}: Props) {
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const currentHref = useRouterState({ select: (s) => s.location.href });
  const nudge = getNudge(subtotal);

  const handleChipApply = (c: AvailableCoupon) => {
    if (c.requiresLogin && !isMember) {
      navigate({ to: "/auth", search: { redirect: currentHref } });
      return;
    }
    if (!c.isEligible) return;
    onApply(c.code);
  };

  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 24,
        marginTop: 20,
      }}
    >
      {/* A — Progress Nudge */}
      <div
        style={{
          background: "var(--mawa-2)",
          borderRadius: "var(--r)",
          padding: "12px 16px",
          marginBottom: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontFamily: "Hanken Grotesk",
            fontSize: 14,
            color: "var(--ink)",
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 18 }}>{nudge.icon}</span>
          <span>{nudge.message}</span>
        </div>
        <div
          style={{
            width: "100%",
            height: 6,
            background: "var(--line)",
            borderRadius: 99,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.min(1, nudge.progress) * 100}%`,
              height: "100%",
              background: nudge.progressColor,
              borderRadius: 99,
              transition: "width 0.6s ease",
            }}
          />
        </div>
      </div>

      {/* B — Available Offers */}
      <div style={{ marginBottom: 18 }}>
        <div
          style={{
            fontFamily: "Hanken Grotesk",
            fontSize: 12,
            color: "var(--ink-soft)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            marginBottom: 12,
          }}
        >
          Available Offers
        </div>
        <div className="am-co-chips">
          {couponsLoading
            ? [0, 1].map((i) => (
                <div
                  key={i}
                  className="am-co-skel"
                  style={{
                    flex: "0 0 220px",
                    height: 64,
                    borderRadius: "var(--r)",
                    background: "var(--mawa-2)",
                  }}
                />
              ))
            : availableCoupons.map((c) => {
                const isApplied = appliedCoupon?.code === c.code;
                if (c.requiresLogin && !isMember) {
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleChipApply(c)}
                      className="am-co-chip am-co-chip-member"
                    >
                      <Sparkles size={16} color="var(--gold)" />
                      <div className="am-co-chip-body">
                        <div className="am-co-chip-code">{c.code}</div>
                        <div className="am-co-chip-label">Member Exclusive</div>
                      </div>
                      <span className="am-co-chip-cta" style={{ color: "var(--gold)" }}>
                        Sign in to unlock
                      </span>
                    </button>
                  );
                }
                if (c.requiresLogin && isMember && c.isEligible) {
                  return (
                    <button
                      key={c.code}
                      type="button"
                      disabled={isApplied}
                      onClick={() => handleChipApply(c)}
                      className="am-co-chip am-co-chip-member"
                    >
                      <Sparkles size={16} color="var(--gold)" />
                      <div className="am-co-chip-body">
                        <div className="am-co-chip-code">{c.code}</div>
                        <div className="am-co-chip-desc">{c.description}</div>
                      </div>
                      <span className="am-co-chip-cta" style={{ color: "var(--gold)" }}>
                        {isApplied ? "Applied ✓" : "Apply"}
                      </span>
                    </button>
                  );
                }
                if (c.isEligible) {
                  return (
                    <button
                      key={c.code}
                      type="button"
                      disabled={isApplied}
                      onClick={() => handleChipApply(c)}
                      className="am-co-chip am-co-chip-eligible"
                    >
                      <Check size={16} color="var(--green)" />
                      <div className="am-co-chip-body">
                        <div className="am-co-chip-code">{c.code}</div>
                        <div className="am-co-chip-desc">{c.description}</div>
                      </div>
                      <span className="am-co-chip-cta" style={{ color: "var(--green)" }}>
                        {isApplied ? "Applied ✓" : "Apply"}
                      </span>
                    </button>
                  );
                }
                return (
                  <div key={c.code} className="am-co-chip am-co-chip-locked">
                    <Lock size={14} color="var(--ink-soft)" />
                    <div className="am-co-chip-body">
                      <div className="am-co-chip-code" style={{ color: "var(--ink-soft)" }}>
                        {c.code}
                      </div>
                      <div className="am-co-chip-desc">{c.description}</div>
                      <div
                        style={{
                          fontSize: 11,
                          color: "var(--saffron)",
                          marginTop: 2,
                        }}
                      >
                        Add ₹{c.amountNeeded} more to unlock
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>

      {/* C/D */}
      {appliedCoupon ? (
        <div
          className="am-co-applied"
          style={{
            background: "rgba(63,122,58,0.08)",
            border: "1.5px solid var(--green)",
            borderRadius: "var(--r)",
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Check size={20} color="var(--green)" />
          <div
            style={{
              flex: 1,
              fontFamily: "Hanken Grotesk",
              fontSize: 14,
              color: "var(--green)",
              fontWeight: 600,
            }}
          >
            {appliedCoupon.code} applied — you save ₹{appliedCoupon.discountAmount}!
          </div>
          <button
            type="button"
            onClick={onRemove}
            style={{
              background: "none",
              border: "none",
              color: "var(--ink-soft)",
              fontSize: 13,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <X size={14} /> Remove
          </button>
        </div>
      ) : (
        <>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              margin: "8px 0 12px",
            }}
          >
            <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
            <span
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 12,
                color: "var(--ink-soft)",
              }}
            >
              Or enter a code
            </span>
            <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code"
              style={{
                flex: 1,
                padding: "11px 14px",
                border: "1px solid var(--line)",
                borderRadius: "var(--r)",
                fontFamily: "Hanken Grotesk",
                fontSize: 14,
                textTransform: "uppercase",
                outline: "none",
                background: "var(--white)",
              }}
            />
            <button
              type="button"
              onClick={() => onApply(code)}
              disabled={couponLoading}
              style={{
                background: "var(--kumkum)",
                color: "#fff",
                fontFamily: "Fraunces",
                fontSize: 15,
                borderRadius: "var(--r)",
                padding: "11px 22px",
                border: "none",
                cursor: couponLoading ? "wait" : "pointer",
                opacity: couponLoading ? 0.7 : 1,
              }}
            >
              {couponLoading ? "…" : "Apply"}
            </button>
          </div>
          {couponError && (
            <div
              className="am-co-err"
              style={{
                marginTop: 10,
                fontFamily: "Hanken Grotesk",
                fontSize: 13,
                color: "var(--kumkum)",
              }}
            >
              {couponError}
            </div>
          )}
        </>
      )}

      <style>{`
        .am-co-chips {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        @media (max-width: 640px) {
          .am-co-chips { flex-wrap: nowrap; overflow-x: auto; padding-bottom: 4px; }
          .am-co-chips > * { flex: 0 0 240px; }
        }
        .am-co-chip {
          display: flex; align-items: flex-start; gap: 10px;
          border-radius: var(--r);
          padding: 10px 14px;
          text-align: left; cursor: pointer;
          font-family: Hanken Grotesk;
          min-width: 220px;
          background: var(--white);
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .am-co-chip:disabled { cursor: default; }
        .am-co-chip-eligible {
          background: rgba(63,122,58,0.08);
          border: 1.5px solid var(--green);
        }
        .am-co-chip-eligible:hover:not(:disabled) { background: rgba(63,122,58,0.14); }
        .am-co-chip-locked {
          background: var(--mawa);
          border: 1px dashed var(--line);
          cursor: default;
        }
        .am-co-chip-member {
          background: linear-gradient(135deg, rgba(201,162,39,0.08), rgba(232,148,26,0.08));
          border: 1px solid var(--gold-soft);
        }
        .am-co-chip-body { flex: 1; min-width: 0; }
        .am-co-chip-code {
          font-size: 14px; font-weight: 600; color: var(--ink);
          letter-spacing: 0.04em;
        }
        .am-co-chip-desc, .am-co-chip-label {
          font-size: 12px; color: var(--ink-soft); margin-top: 2px;
        }
        .am-co-chip-label {
          text-transform: uppercase; letter-spacing: 0.08em;
          color: var(--gold); font-size: 10px;
        }
        .am-co-chip-cta { font-size: 13px; font-weight: 600; align-self: center; }
        .am-co-applied { animation: amCoSlideIn 0.3s ease both; }
        .am-co-err { animation: amCoFade 0.25s ease both; }
        .am-co-skel { animation: amCoPulse 1.2s ease-in-out infinite; }
        @keyframes amCoSlideIn { from { opacity: 0; transform: translateY(-6px);} to { opacity: 1; transform: none; } }
        @keyframes amCoFade { from { opacity: 0;} to { opacity: 1; } }
        @keyframes amCoPulse { 0%,100% { opacity: 0.7; } 50% { opacity: 1; } }
      `}</style>
    </div>
  );
}

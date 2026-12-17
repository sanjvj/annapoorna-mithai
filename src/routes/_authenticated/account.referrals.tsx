import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Check, Share2, Gift } from "lucide-react";
import { getMyReferral } from "@/lib/referrals.functions";

export const Route = createFileRoute("/_authenticated/account/referrals")({
  component: ReferralsPage,
});

function ReferralsPage() {
  const fn = useServerFn(getMyReferral);
  const { data, isLoading } = useQuery({ queryKey: ["referral"], queryFn: () => fn() });
  const [copied, setCopied] = useState(false);

  const link = data
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/?ref=${data.code}`
    : "";

  function copy() {
    if (!link) return;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const waMsg = `I love Annapoorna Mithai — handmade sweets from Madurai! Use my code ${data?.code ?? ""} for 100 Mithai Points on your first order: ${link}`;

  return (
    <div>
      <div
        style={card({
          background: "linear-gradient(135deg, var(--kumkum), #C13030)",
          color: "var(--white)",
          border: "none",
        })}
      >
        <p
          style={{
            fontSize: 12,
            opacity: 0.85,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          Refer & earn
        </p>
        <h2
          style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 700, marginTop: 4 }}
        >
          Share the sweetness
        </h2>
        <p style={{ marginTop: 6, fontSize: 14, opacity: 0.95 }}>
          Friends get <strong>100 Mithai Points</strong> on signup · you get{" "}
          <strong>250 points</strong> when they redeem.
        </p>
      </div>

      <div style={{ ...card(), marginTop: 16 }}>
        <label style={{ fontSize: 13, color: "var(--ink-2)", fontWeight: 600 }}>
          Your referral code
        </label>
        <div
          style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8, flexWrap: "wrap" }}
        >
          <div
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 22,
              fontWeight: 700,
              color: "var(--ink)",
              letterSpacing: "0.1em",
              padding: "10px 16px",
              background: "var(--mawa)",
              border: "1px solid var(--line)",
              borderRadius: 10,
            }}
          >
            {isLoading ? "…" : (data?.code ?? "—")}
          </div>
          <button onClick={copy} style={btnGhost}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy link"}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(waMsg)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={btnPrimary}
          >
            <Share2 size={14} /> Share on WhatsApp
          </a>
        </div>
        <p style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 12, wordBreak: "break-all" }}>
          {link}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
        <div style={card()}>
          <p
            style={{
              fontSize: 12,
              color: "var(--ink-2)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Friends joined
          </p>
          <p style={{ fontSize: 28, fontWeight: 700, color: "var(--ink)", marginTop: 4 }}>
            {data?.total_redemptions ?? 0}
          </p>
        </div>
        <div style={card()}>
          <p
            style={{
              fontSize: 12,
              color: "var(--ink-2)",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            Points earned
          </p>
          <p style={{ fontSize: 28, fontWeight: 700, color: "var(--kumkum)", marginTop: 4 }}>
            {data?.total_points ?? 0}
          </p>
        </div>
      </div>

      <div style={{ ...card(), marginTop: 16 }}>
        <h3
          style={{
            fontSize: 15,
            fontWeight: 700,
            color: "var(--ink)",
            marginBottom: 12,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Gift size={16} /> How it works
        </h3>
        <ol
          style={{ paddingLeft: 18, display: "grid", gap: 6, color: "var(--ink-2)", fontSize: 14 }}
        >
          <li>Share your code or link with friends.</li>
          <li>They sign up at Annapoorna Mithai using your link.</li>
          <li>
            They get <strong style={{ color: "var(--ink)" }}>100 Mithai Points</strong> instantly.
          </li>
          <li>
            You get <strong style={{ color: "var(--ink)" }}>250 Mithai Points</strong> credited to
            your account.
          </li>
        </ol>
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
const btnPrimary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 14px",
  borderRadius: 999,
  background: "var(--kumkum)",
  color: "var(--white)",
  fontWeight: 600,
  fontSize: 13,
  border: "none",
  cursor: "pointer",
  textDecoration: "none",
};
const btnGhost: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 14px",
  borderRadius: 999,
  background: "var(--white)",
  color: "var(--ink)",
  fontWeight: 600,
  fontSize: 13,
  border: "1px solid var(--line)",
  cursor: "pointer",
};

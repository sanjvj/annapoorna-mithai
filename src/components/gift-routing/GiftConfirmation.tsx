import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Copy, Check } from "lucide-react";
import type { Shipment } from "@/types/giftRouting";

interface Props {
  confirmedOrders: string[];
  paymentId: string;
  shipments: Shipment[];
}

export default function GiftConfirmation({ confirmedOrders, paymentId, shipments }: Props) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ background: "var(--mawa)", minHeight: "100vh", padding: "var(--pad)" }}>
      <div style={{ maxWidth: "var(--maxw)", margin: "0 auto", textAlign: "center" }}>
        <div
          className="am-gc-check"
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "var(--green)",
            color: "#fff",
            display: "grid",
            placeItems: "center",
            margin: "0 auto",
            fontSize: 36,
          }}
        >
          <Check size={36} strokeWidth={3} />
        </div>
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 40,
            color: "var(--ink)",
            marginTop: 24,
            lineHeight: 1.1,
          }}
        >
          Your gifts are on their way! 🎁
        </h1>
        <div style={{ fontSize: 16, color: "var(--ink-soft)", marginTop: 8 }}>
          Payment confirmed — we'll start packing right away.
        </div>

        <div
          style={{
            background: "var(--mawa-2)",
            borderRadius: "var(--r)",
            padding: "16px 20px",
            margin: "28px auto",
            maxWidth: 480,
            textAlign: "left",
          }}
        >
          <div
            style={{
              fontSize: 12,
              color: "var(--ink-soft)",
              textTransform: "uppercase",
              letterSpacing: "0.14em",
            }}
          >
            Payment Reference
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
            <code
              style={{
                fontSize: 14,
                color: "var(--ink)",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                flex: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {paymentId}
            </code>
            <button
              type="button"
              onClick={copy}
              aria-label="Copy"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--ink-soft)",
                padding: 4,
              }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
            </button>
          </div>
        </div>

        <div style={{ maxWidth: 800, margin: "0 auto", textAlign: "left" }}>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 22,
              color: "var(--ink)",
              margin: "0 0 16px",
            }}
          >
            Orders Created
          </h2>
          <div
            className="am-gc-grid"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
          >
            {shipments.map((s, idx) => {
              const orderId = confirmedOrders[idx] ?? "—";
              const names = s.items.map((i) => i.productName).join(", ");
              return (
                <div
                  key={s.recipient.id}
                  style={{
                    background: "var(--white)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r)",
                    padding: 16,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: 16,
                        color: "var(--green)",
                      }}
                    >
                      ✓ {orderId}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{s.recipient.name}</div>
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "var(--ink-soft)",
                      marginTop: 6,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {names}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                    {s.recipient.city}, {s.recipient.state}
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: "var(--kumkum)",
                      fontWeight: 600,
                      textAlign: "right",
                      marginTop: 6,
                    }}
                  >
                    ₹{s.subtotal}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            marginTop: 40,
          }}
        >
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="am-magnetic"
            style={{
              background: "var(--kumkum)",
              color: "#fff",
              border: "none",
              borderRadius: "var(--r)",
              padding: "14px 28px",
              fontFamily: "var(--font-serif)",
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            Continue Shopping →
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            style={{
              background: "none",
              border: "none",
              color: "var(--ink-soft)",
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Back to Home
          </button>
        </div>
      </div>

      <style>{`
        @keyframes amGcCheckIn { 0% { transform: scale(0); } 100% { transform: scale(1); } }
        .am-gc-check { animation: amGcCheckIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        @media (max-width: 640px) {
          .am-gc-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

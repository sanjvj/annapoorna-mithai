import { Loader2 } from "lucide-react";
import type { AppliedCoupon, CheckoutCartItem } from "@/types/checkout";

interface Props {
  cartItems: CheckoutCartItem[];
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  grandTotal: number;
  appliedCoupon: AppliedCoupon | null;
  isPaying: boolean;
  onPay: () => void;
  deliveryStatus?: "idle" | "loading" | "ready" | "unavailable";
  deliveryLabel?: string;
}

export default function OrderSummary({
  cartItems,
  subtotal,
  discountAmount,
  deliveryCharge,
  grandTotal,
  appliedCoupon,
  isPaying,
  onPay,
  deliveryStatus = "ready",
  deliveryLabel,
}: Props) {
  const payDisabled =
    isPaying || grandTotal <= 0 || deliveryStatus === "loading" || deliveryStatus === "unavailable";
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 24,
      }}
    >
      <h2
        style={{
          fontFamily: "Fraunces, var(--font-serif)",
          fontSize: 22,
          color: "var(--ink)",
          marginBottom: 20,
          fontWeight: 600,
        }}
      >
        Order Summary
      </h2>

      <div
        style={{
          maxHeight: cartItems.length > 4 ? 280 : "none",
          overflowY: cartItems.length > 4 ? "auto" : "visible",
        }}
      >
        {cartItems.map((item, i) => (
          <div
            key={`${item.variantId}-${i}`}
            style={{
              display: "flex",
              gap: 12,
              padding: "10px 0",
              borderBottom: i < cartItems.length - 1 ? "1px solid var(--line)" : "none",
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 10,
                background: "var(--mawa)",
                flexShrink: 0,
                overflow: "hidden",
              }}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.productName}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : null}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontFamily: "Fraunces, var(--font-serif)",
                  fontSize: 14,
                  color: "var(--ink)",
                  fontWeight: 600,
                }}
              >
                {item.productName}
              </div>
              <div
                style={{
                  fontFamily: "Hanken Grotesk",
                  fontSize: 12,
                  color: "var(--ink-soft)",
                }}
              >
                {item.variantName}
                {item.variantName ? " · " : ""}
                Qty {item.quantity}
              </div>
            </div>
            <div
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 14,
                color: "var(--kumkum)",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              ₹{item.price * item.quantity}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: 16,
          paddingTop: 14,
          borderTop: "1px solid var(--line)",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <Row label="Subtotal" value={`₹${subtotal}`} />
        <Row
          label="Delivery"
          value={
            deliveryStatus === "loading" ? (
              <span
                style={{
                  color: "var(--ink-soft)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Loader2 size={12} style={{ animation: "amCoSpin 0.8s linear infinite" }} />{" "}
                Calculating…
              </span>
            ) : deliveryStatus === "idle" ? (
              <span style={{ color: "var(--ink-soft)", fontSize: 12, fontWeight: 400 }}>
                Enter address to calculate
              </span>
            ) : deliveryStatus === "unavailable" ? (
              <span style={{ color: "var(--kumkum)", fontSize: 12, fontWeight: 500 }}>
                Not available for this address
              </span>
            ) : deliveryCharge === 0 ? (
              <span style={{ color: "var(--green)" }}>FREE 🚚</span>
            ) : (
              <span>
                ₹{deliveryCharge}
                {deliveryLabel && (
                  <span style={{ color: "var(--ink-soft)", fontSize: 11, fontWeight: 400 }}>
                    {" "}
                    ({deliveryLabel})
                  </span>
                )}
              </span>
            )
          }
        />

        {appliedCoupon && discountAmount > 0 && (
          <Row
            label={`Discount (${appliedCoupon.code})`}
            value={<span style={{ color: "var(--green)" }}>-₹{discountAmount}</span>}
            highlight
          />
        )}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginTop: 10,
            paddingTop: 12,
            borderTop: "1px solid var(--line)",
          }}
        >
          <span
            style={{
              fontFamily: "Fraunces, var(--font-serif)",
              fontSize: 18,
              color: "var(--ink)",
              fontWeight: 700,
            }}
          >
            Total
          </span>
          <span
            style={{
              fontFamily: "Fraunces, var(--font-serif)",
              fontSize: 22,
              color: "var(--kumkum)",
              fontWeight: 700,
            }}
          >
            ₹{grandTotal}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onPay}
        disabled={payDisabled}
        className="am-co-pay-btn"
        style={{
          width: "100%",
          marginTop: 20,
          background: "var(--kumkum)",
          color: "#fff",
          fontFamily: "Fraunces, var(--font-serif)",
          fontSize: 18,
          fontWeight: 600,
          border: "none",
          borderRadius: "var(--r-lg)",
          padding: 16,
          cursor: payDisabled ? "not-allowed" : "pointer",
          boxShadow: "var(--shadow)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: payDisabled ? 0.6 : 1,
        }}
      >
        {isPaying ? (
          <>
            <Loader2 size={18} style={{ animation: "amCoSpin 0.8s linear infinite" }} />
            Processing…
          </>
        ) : deliveryStatus === "loading" ? (
          <>Calculating delivery…</>
        ) : deliveryStatus === "idle" ? (
          <>Enter address to continue</>
        ) : deliveryStatus === "unavailable" ? (
          <>Delivery unavailable</>
        ) : (
          <>Pay ₹{grandTotal} →</>
        )}
      </button>

      <div
        style={{
          textAlign: "center",
          marginTop: 12,
          fontFamily: "Hanken Grotesk",
          fontSize: 12,
          color: "var(--ink-soft)",
        }}
      >
        🔒 Secured by Razorpay
        <div
          style={{
            display: "inline-flex",
            gap: 8,
            marginLeft: 10,
            verticalAlign: "middle",
            alignItems: "center",
            color: "var(--ink-soft)",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.04em",
          }}
          aria-hidden
        >
          <span>VISA</span>
          <span>·</span>
          <span>MASTERCARD</span>
          <span>·</span>
          <span>UPI</span>
          <span>·</span>
          <span>RUPAY</span>
        </div>
      </div>

      <style>{`
        .am-co-pay-btn:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 26px 50px -20px rgba(122,18,18,0.55);
        }
        @keyframes amCoSpin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        fontFamily: "Hanken Grotesk",
        fontSize: 14,
        animation: highlight ? "amCoFade 0.3s ease both" : undefined,
      }}
    >
      <span style={{ color: "var(--ink-soft)" }}>{label}</span>
      <span style={{ color: "var(--ink)", fontWeight: 600 }}>{value}</span>
    </div>
  );
}

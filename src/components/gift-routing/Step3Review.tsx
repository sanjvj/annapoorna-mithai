import type { Shipment } from "@/types/giftRouting";

interface Props {
  shipments: Shipment[];
  grandTotal: number;
  onNext: () => void;
  onBack: () => void;
}

export default function Step3Review({ shipments, grandTotal, onNext, onBack }: Props) {
  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h2
          style={{ fontFamily: "var(--font-serif)", fontSize: 32, color: "var(--ink)", margin: 0 }}
        >
          Review Your Shipments
        </h2>
        <div style={{ fontSize: 15, color: "var(--ink-soft)", marginTop: 6 }}>
          Each shipment will be a separate order.
        </div>
      </div>

      {shipments.map((s, idx) => {
        const initial = s.recipient.name.charAt(0).toUpperCase();
        return (
          <div
            key={s.recipient.id}
            style={{
              borderRadius: "var(--r-lg)",
              overflow: "hidden",
              border: "1px solid var(--line)",
              marginBottom: 20,
              boxShadow: "var(--shadow)",
            }}
          >
            <div
              style={{
                background: "var(--mawa-2)",
                padding: "16px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, var(--kumkum), var(--saffron))",
                    color: "#fff",
                    fontFamily: "var(--font-serif)",
                    fontSize: 15,
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {initial}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--ink-soft)",
                      textTransform: "uppercase",
                      letterSpacing: "0.14em",
                    }}
                  >
                    Shipment {idx + 1}
                  </div>
                  <div
                    style={{ fontFamily: "var(--font-serif)", fontSize: 18, color: "var(--ink)" }}
                  >
                    {s.recipient.name}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onBack}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--kumkum)",
                  fontSize: 13,
                  cursor: "pointer",
                  fontFamily: "var(--font-sans)",
                }}
              >
                Edit
              </button>
            </div>

            <div style={{ background: "var(--white)", padding: "16px 20px" }}>
              {s.items.map((it) => (
                <div
                  key={it.cartItemId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 0",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "var(--mawa-2)",
                      flexShrink: 0,
                    }}
                  >
                    {it.imageUrl && (
                      <img
                        src={it.imageUrl}
                        alt=""
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: 15,
                        color: "var(--ink)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {it.productName}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                      {it.variantName} · Qty {it.quantity}
                    </div>
                  </div>
                  <div style={{ fontSize: 15, color: "var(--kumkum)", fontWeight: 600 }}>
                    ₹{it.price * it.quantity}
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 12, fontSize: 13, color: "var(--ink-soft)" }}>
                📍 {s.recipient.addressLine1}
                {s.recipient.addressLine2 ? `, ${s.recipient.addressLine2}` : ""},{" "}
                {s.recipient.city}, {s.recipient.state} - {s.recipient.pincode}
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 4 }}>
                📱 {s.recipient.mobile}
              </div>
            </div>

            <div
              style={{
                padding: "12px 20px",
                borderTop: "1px solid var(--line)",
                textAlign: "right",
                background: "var(--white)",
              }}
            >
              <span style={{ fontFamily: "var(--font-serif)", fontSize: 17, color: "var(--ink)" }}>
                Subtotal: ₹{s.subtotal}
              </span>
            </div>
          </div>
        );
      })}

      <div
        style={{
          background: "var(--kumkum)",
          borderRadius: "var(--r-lg)",
          padding: "24px 28px",
          color: "#fff",
          marginTop: 28,
        }}
      >
        <div style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>
          Total across all shipments
        </div>
        <div
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 40,
            color: "#fff",
            lineHeight: 1.1,
            marginTop: 4,
          }}
        >
          ₹{grandTotal}
        </div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>
          Delivery charges calculated at checkout
        </div>
        <div style={{ fontSize: 12, color: "var(--gold-soft)", marginTop: 12 }}>
          ⚡ Online payment only — no cash on delivery for multi-address orders
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 28 }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            padding: "14px 22px",
            borderRadius: "var(--r)",
            background: "transparent",
            color: "var(--ink)",
            border: "1px solid var(--line)",
            fontFamily: "var(--font-sans)",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="am-magnetic"
          style={{
            flex: 1,
            padding: "16px 22px",
            borderRadius: "var(--r)",
            background: "var(--white)",
            color: "var(--kumkum)",
            border: "1px solid var(--kumkum)",
            fontFamily: "var(--font-serif)",
            fontSize: 18,
            cursor: "pointer",
          }}
        >
          Pay ₹{grandTotal} →
        </button>
      </div>
    </div>
  );
}

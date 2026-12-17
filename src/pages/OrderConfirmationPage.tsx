import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import type { CheckoutCartItem, DeliveryDetails, AppliedCoupon } from "@/types/checkout";

interface StoredOrder {
  orderId: string;
  paymentId: string;
  grandTotal: number;
  subtotal?: number;
  discount?: number;
  delivery?: number;
  cartItems?: CheckoutCartItem[];
  deliveryDetails?: DeliveryDetails;
  appliedCoupon?: AppliedCoupon | null;
  date?: string;
}

export default function OrderConfirmationPage() {
  const [order, setOrder] = useState<StoredOrder | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = sessionStorage.getItem("am_last_order");
    if (raw) {
      try {
        setOrder(JSON.parse(raw));
      } catch {}
    }
  }, []);

  if (!order) {
    return (
      <Layout>
        <section
          style={{
            maxWidth: 560,
            margin: "0 auto",
            padding: "100px var(--pad)",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontFamily: "Fraunces, var(--font-serif)",
              fontSize: 32,
              fontWeight: 600,
              color: "var(--ink)",
            }}
          >
            No recent order found
          </h1>
          <p style={{ color: "var(--ink-soft)", marginTop: 10 }}>
            It looks like you arrived here directly. Browse our sweets to place an order.
          </p>
          <Link
            to="/shop"
            style={{
              display: "inline-block",
              marginTop: 22,
              padding: "12px 24px",
              borderRadius: 999,
              background: "var(--kumkum)",
              color: "#fff",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Browse Products
          </Link>
        </section>
      </Layout>
    );
  }

  const date = order.date
    ? new Date(order.date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";
  const items = order.cartItems ?? [];
  const d = order.deliveryDetails;

  return (
    <Layout>
      <section
        style={{
          background: "var(--mawa)",
          padding: "clamp(40px, 7vw, 80px) var(--pad)",
        }}
      >
        <div style={{ maxWidth: 720, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div
              style={{
                width: 84,
                height: 84,
                borderRadius: 999,
                background: "#eef6ec",
                color: "var(--green)",
                display: "grid",
                placeItems: "center",
                margin: "0 auto 22px",
              }}
            >
              <Check size={44} strokeWidth={3} />
            </div>
            <h1
              style={{
                fontFamily: "Fraunces, var(--font-serif)",
                fontSize: 40,
                fontWeight: 600,
                color: "var(--ink)",
                letterSpacing: "-0.02em",
              }}
            >
              Order Confirmed! 🎉
            </h1>
            <p
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 15,
                color: "var(--ink-soft)",
                marginTop: 8,
              }}
            >
              {date ? `Placed on ${date}` : "Thank you for your order!"}
            </p>
          </div>

          <div
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-lg)",
              padding: 26,
              marginBottom: 20,
            }}
          >
            <Row
              label="Order ID"
              value={order.orderId || `#AM-${Date.now().toString().slice(-6)}`}
            />
            <Row label="Payment ID" value={order.paymentId || "pay_SUCCESS"} mono />
            <Row label="Total Paid" value={`₹${order.grandTotal}`} bold />
          </div>

          {d && (
            <div
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-lg)",
                padding: 26,
                marginBottom: 20,
              }}
            >
              <h2
                style={{
                  fontFamily: "Fraunces",
                  fontSize: 18,
                  fontWeight: 600,
                  color: "var(--ink)",
                  marginBottom: 14,
                }}
              >
                Delivery Address
              </h2>
              <p
                style={{
                  fontFamily: "Hanken Grotesk",
                  fontSize: 14,
                  color: "var(--ink)",
                  lineHeight: 1.7,
                }}
              >
                <strong>{d.fullName}</strong>
                <br />
                {d.addressLine1}
                {d.addressLine2 ? `, ${d.addressLine2}` : ""}
                <br />
                {d.city}, {d.state} - {d.pincode}
                <br />
                <span style={{ color: "var(--ink-soft)" }}>
                  {d.mobile} · {d.email}
                </span>
              </p>
            </div>
          )}

          {items.length > 0 && (
            <div
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-lg)",
                padding: 26,
                marginBottom: 20,
              }}
            >
              <h2
                style={{
                  fontFamily: "Fraunces",
                  fontSize: 18,
                  fontWeight: 600,
                  color: "var(--ink)",
                  marginBottom: 14,
                }}
              >
                Items Ordered
              </h2>
              {items.map((it, i) => (
                <div
                  key={`${it.variantId}-${i}`}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: "Hanken Grotesk",
                    fontSize: 14,
                    padding: "10px 0",
                    borderBottom: i < items.length - 1 ? "1px solid var(--line)" : "none",
                  }}
                >
                  <span style={{ color: "var(--ink)" }}>
                    {it.productName}
                    {it.variantName ? ` · ${it.variantName}` : ""} × {it.quantity}
                  </span>
                  <span style={{ color: "var(--kumkum)", fontWeight: 600 }}>
                    ₹{it.price * it.quantity}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div style={{ textAlign: "center", marginTop: 30 }}>
            <Link
              to="/shop"
              style={{
                display: "inline-block",
                padding: "14px 28px",
                borderRadius: 999,
                background: "var(--kumkum)",
                color: "#fff",
                fontFamily: "Fraunces",
                fontSize: 16,
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Continue Shopping →
            </Link>
            <p
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 12,
                color: "var(--ink-soft)",
                marginTop: 18,
              }}
            >
              Need help? Email{" "}
              <a href="mailto:hello@annapoornamithai.com" style={{ color: "var(--kumkum)" }}>
                hello@annapoornamithai.com
              </a>
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}

function Row({
  label,
  value,
  mono,
  bold,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "12px 0",
        borderBottom: "1px solid var(--line)",
        fontFamily: "Hanken Grotesk",
        fontSize: 14,
      }}
    >
      <span style={{ color: "var(--ink-soft)" }}>{label}</span>
      <span
        style={{
          color: "var(--ink)",
          fontWeight: bold ? 700 : 600,
          fontFamily: mono ? "monospace" : undefined,
          wordBreak: "break-all",
          textAlign: "right",
        }}
      >
        {value}
      </span>
    </div>
  );
}

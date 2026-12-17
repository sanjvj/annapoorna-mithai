import { createFileRoute, Link } from "@tanstack/react-router";
import { Package } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account/orders")({
  component: OrdersPage,
});

function OrdersPage() {
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r)",
        padding: 32,
        textAlign: "center",
      }}
    >
      <Package size={36} color="var(--ink-2)" style={{ margin: "0 auto" }} />
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 22,
          fontWeight: 700,
          color: "var(--ink)",
          marginTop: 12,
        }}
      >
        Your order history
      </h2>
      <p
        style={{
          fontSize: 14,
          color: "var(--ink-2)",
          marginTop: 6,
          maxWidth: 460,
          marginInline: "auto",
        }}
      >
        Checkout runs on Shopify's secure pages, so order details and tracking live there. We'll
        pull them into this dashboard next — for now, your most recent order confirmation email has
        tracking links.
      </p>
      <Link
        to="/shop"
        style={{
          display: "inline-block",
          marginTop: 18,
          padding: "10px 18px",
          background: "var(--kumkum)",
          color: "var(--white)",
          borderRadius: 10,
          fontWeight: 600,
          fontSize: 14,
        }}
      >
        Continue shopping
      </Link>
    </div>
  );
}

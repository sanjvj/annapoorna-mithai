import { Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Gift } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useCart } from "@/context/CartContext";
import { SuggestedProducts } from "@/components/checkout/SuggestedProducts";
import type { Category } from "@/data/mockData";

const BULK_THRESHOLD = 5;

function ThumbIcon({ category }: { category: Category }) {
  const fill =
    category === "sweets"
      ? "#c98a2b"
      : category === "savouries"
        ? "#9b6a1f"
        : category === "healthy"
          ? "#c8aa72"
          : "#A21B1B";
  return (
    <svg width="40" height="40" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="20" fill={fill} opacity="0.85" />
    </svg>
  );
}

export default function CartPage() {
  const { cart, updateQty, removeFromCart, cartSubtotal, isLoading } = useCart();
  const navigate = useNavigate();

  const lines = Object.values(cart);
  const subtotal = cartSubtotal();
  const total = subtotal;

  if (lines.length === 0) {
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
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 999,
              background: "var(--mawa-2)",
              color: "var(--kumkum)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 22px",
            }}
          >
            <ShoppingBag size={36} />
          </div>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 36,
              fontWeight: 600,
              color: "var(--ink)",
            }}
          >
            Your cart is empty
          </h1>
          <p style={{ color: "var(--ink-soft)", marginTop: 10, fontSize: 15 }}>
            Looks like you haven't added anything yet.
          </p>
          <Link
            to="/shop"
            style={{
              display: "inline-block",
              marginTop: 26,
              padding: "14px 28px",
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

  const isPiece = (l: (typeof lines)[number]) => l.selectedVariant.type === "pieces";
  const hasBulkItem = lines.some((l) => !isPiece(l) && l.quantity >= BULK_THRESHOLD);
  const goToBulk = (productLines: typeof lines) => {
    navigate({
      to: "/bulk-order",
      state: {
        fromCart: true,
        products: productLines.map((l) => ({
          id: l.selectedVariant.id,
          name: l.product.name,
          variant: l.selectedVariant.label,
          quantity: l.quantity,
          price: l.selectedVariant.price,
        })),
      } as any,
    });
  };

  return (
    <Layout>
      <section
        style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: "40px var(--pad) 80px" }}
      >
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(30px, 4vw, 42px)",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "var(--ink)",
            marginBottom: 16,
          }}
        >
          Your Cart
        </h1>

        {hasBulkItem && (
          <div
            className="am-cart-bulk-banner"
            style={{
              background: "var(--rosewater, #FBEEEC)",
              borderLeft: "3px solid var(--kumkum)",
              padding: "12px 16px",
              borderRadius: "var(--r)",
              marginBottom: 20,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 14, color: "var(--ink)" }}>
              🎁 You qualify for bulk discounts on some items.
            </span>
            <button
              type="button"
              onClick={() =>
                goToBulk(lines.filter((l) => !isPiece(l) && l.quantity >= BULK_THRESHOLD))
              }
              style={{
                background: "none",
                border: "none",
                color: "var(--kumkum)",
                fontWeight: 700,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              View Bulk Options →
            </button>
          </div>
        )}

        <div className="am-cart-grid">
          {/* Items */}
          <div
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r)",
              padding: "8px 24px",
            }}
          >
            {lines.map((line, idx) => (
              <div
                key={line.product.id}
                style={{ borderBottom: idx < lines.length - 1 ? "1px solid var(--line)" : "none" }}
              >
                <div style={{ display: "flex", gap: 18, alignItems: "center", padding: "22px 0" }}>
                  <div
                    style={{
                      width: 88,
                      height: 88,
                      borderRadius: 12,
                      background: "var(--mawa)",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      overflow: "hidden",
                    }}
                  >
                    {line.product.image || line.product.images?.[0]?.url ? (
                      <img
                        src={line.product.image || line.product.images?.[0]?.url}
                        alt={line.product.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <ThumbIcon category={line.product.category} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 16, fontWeight: 600, color: "var(--ink)" }}>
                      {line.product.name} · {line.selectedVariant.label}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 4 }}>
                      {line.selectedVariant.type === "pieces" ? "Pieces order" : "Weight order"}
                    </div>
                    <button
                      onClick={() => removeFromCart(line.product.id)}
                      className="am-cart-remove"
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        marginTop: 8,
                        fontSize: 12,
                        color: "var(--ink-soft)",
                        textDecoration: "underline",
                        cursor: "pointer",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 12,
                    }}
                  >
                    {isPiece(line) ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: 4,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "var(--ink)",
                            background: "var(--mawa-2)",
                            padding: "6px 12px",
                            borderRadius: 999,
                          }}
                        >
                          {line.selectedVariant.label}
                        </span>
                        {line.product.sourceSlug && (
                          <Link
                            to="/product/$slug"
                            params={{ slug: line.product.sourceSlug }}
                            style={{
                              fontSize: 12,
                              color: "var(--kumkum)",
                              textDecoration: "underline",
                            }}
                          >
                            Edit
                          </Link>
                        )}
                      </div>
                    ) : (
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          border: "1.4px solid var(--line)",
                          borderRadius: 999,
                          padding: 3,
                        }}
                      >
                        <button
                          onClick={() => updateQty(line.product.id, line.quantity - 1)}
                          aria-label="Decrease"
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 999,
                            border: "none",
                            background: "transparent",
                            color: "var(--kumkum)",
                            cursor: "pointer",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Minus size={14} />
                        </button>
                        <span
                          style={{
                            minWidth: 30,
                            textAlign: "center",
                            fontWeight: 700,
                            color: "var(--ink)",
                            fontSize: 14,
                          }}
                        >
                          {line.quantity}
                        </span>
                        <button
                          onClick={() => updateQty(line.product.id, line.quantity + 1)}
                          aria-label="Increase"
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 999,
                            border: "none",
                            background: "transparent",
                            color: "var(--kumkum)",
                            cursor: "pointer",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    )}
                    <div
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: 18,
                        fontWeight: 700,
                        color: "var(--ink)",
                      }}
                    >
                      ₹{line.selectedVariant.price * line.quantity}
                    </div>
                  </div>
                </div>
                {!isPiece(line) && line.quantity >= BULK_THRESHOLD && (
                  <div
                    className="am-cart-bulk-card"
                    style={{
                      background: "linear-gradient(135deg, #FBF4E6, #F4E9D2)",
                      border: "1px solid var(--gold-soft)",
                      borderRadius: "var(--r)",
                      padding: "14px 18px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      marginBottom: 16,
                    }}
                  >
                    <Gift size={24} style={{ color: "var(--kumkum)", flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>
                        💡 Ordering {line.quantity} or more? Get up to 20% off on bulk orders!
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>
                        Minimum 20 units required on bulk orders. Return gifts, weddings & events —
                        custom packaging available
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToBulk([line])}
                      style={{
                        background: "var(--kumkum)",
                        color: "#fff",
                        borderRadius: 999,
                        padding: "8px 16px",
                        fontSize: 13,
                        fontWeight: 600,
                        border: "none",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      Explore Bulk →
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="am-cart-summary">
            <div
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r)",
                padding: 26,
              }}
            >
              <h2
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 21,
                  fontWeight: 600,
                  color: "var(--ink)",
                  marginBottom: 18,
                }}
              >
                Order Summary
              </h2>

              <div
                style={{
                  borderTop: "1px solid var(--line)",
                  paddingTop: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <Row label="Subtotal" value={`₹${subtotal}`} />
                <div style={{ fontSize: 12, color: "var(--ink-soft)", fontStyle: "italic" }}>
                  Delivery calculated at checkout based on your address.
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    marginTop: 10,
                    paddingTop: 14,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <span style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>Total</span>
                  <span
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: 24,
                      fontWeight: 700,
                      color: "var(--ink)",
                    }}
                  >
                    ₹{total}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate({ to: "/send-as-gifts" as never })}
                className="gift-split-btn"
                style={{
                  width: "100%",
                  marginTop: 16,
                  marginBottom: 12,
                  background: "var(--rosewater)",
                  border: "1.5px solid var(--kumkum)",
                  borderRadius: "var(--r)",
                  padding: "14px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--mawa-2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "var(--rosewater)")}
              >
                <Gift size={22} color="var(--kumkum)" />
                <span style={{ flex: 1 }}>
                  <span
                    className="gift-split-title"
                    style={{
                      display: "block",
                      fontFamily: "var(--font-serif)",
                      fontSize: 16,
                      color: "var(--kumkum)",
                    }}
                  >
                    Send to Multiple People
                  </span>
                  <span
                    className="gift-split-sub"
                    style={{
                      display: "block",
                      fontFamily: "var(--font-sans)",
                      fontSize: 12,
                      color: "var(--ink-soft)",
                      marginTop: 2,
                    }}
                  >
                    Split this order across different addresses
                  </span>
                </span>
              </button>

              <button
                onClick={() => {
                  try {
                    sessionStorage.removeItem("am_gift_checkout");
                  } catch {}
                  navigate({ to: "/checkout" });
                }}
                disabled={isLoading}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "14px 22px",
                  borderRadius: 999,
                  background: "var(--kumkum)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 15,
                  border: "none",
                  cursor: isLoading ? "wait" : "pointer",
                  opacity: isLoading ? 0.6 : 1,
                }}
              >
                {isLoading ? "Updating cart…" : "Proceed to Checkout →"}
              </button>
              <div
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: 8,
                  fontSize: 11.5,
                  color: "var(--ink-soft)",
                }}
              >
                Delivery, coupon and payment on the next step.
              </div>
              <Link
                to="/shop"
                style={{
                  display: "block",
                  textAlign: "center",
                  marginTop: 12,
                  fontSize: 13,
                  color: "var(--ink-soft)",
                  textDecoration: "underline",
                }}
                className="am-cart-cont"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>

        <SuggestedProducts />
      </section>

      <style>{`
        .am-cart-grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
        .am-cart-summary { position: sticky; top: 96px; }
        .am-cart-suggest-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
        .am-cart-suggest-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.06); }

        .am-cart-remove:hover { color: var(--kumkum) !important; }
        .am-cart-cont:hover { color: var(--kumkum) !important; }
        @media (max-width: 900px) {
          .am-cart-grid { grid-template-columns: 1fr; }
          .am-cart-summary { position: static; }
          .am-cart-suggest-grid { grid-template-columns: repeat(2, 1fr); }
        }

        @media (max-width: 520px) {
          .am-cart-bulk-banner { flex-direction: column; align-items: stretch !important; }
          .am-cart-bulk-banner button { width: 100%; padding: 10px 16px; background: var(--kumkum); color: #fff; border-radius: 999px; }
          .am-cart-bulk-card { flex-direction: column; align-items: stretch !important; text-align: center; }
          .am-cart-bulk-card button { width: 100%; }
        }
      `}</style>
    </Layout>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: 14,
        color: color ?? "var(--ink)",
      }}
    >
      <span style={{ color: "var(--ink-soft)" }}>{label}</span>
      <span style={{ fontWeight: 600, color: color ?? "var(--ink)" }}>{value}</span>
    </div>
  );
}

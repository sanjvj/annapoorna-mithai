import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { X, Minus, Plus, ShoppingBag, Gift } from "lucide-react";
import { useCart } from "@/context/CartContext";
import type { Category, Product } from "@/data/mockData";

function Thumb({ category }: { category: Category }) {
  const fill =
    category === "sweets"
      ? "#c98a2b"
      : category === "savouries"
        ? "#9b6a1f"
        : category === "healthy"
          ? "#c8aa72"
          : "#A21B1B";
  return (
    <svg width="28" height="28" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="22" fill={fill} opacity="0.85" />
    </svg>
  );
}

function isPieceVariant(line: { selectedVariant: { type: "weight" | "pieces" } }) {
  return line.selectedVariant.type === "pieces";
}

const BULK_THRESHOLD = 5;

export function CartDrawer() {
  const {
    drawerOpen,
    closeCart,
    cart,
    updateQty,
    removeFromCart,
    cartSubtotal,
    openCheckout,
    checkoutUrl,
    isLoading,
  } = useCart();
  const lines = Object.values(cart);
  const subtotal = cartSubtotal();
  const bulkLines = lines.filter(
    (line) => !isPieceVariant(line) && line.quantity >= BULK_THRESHOLD,
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    if (drawerOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeCart]);

  return (
    <div
      aria-hidden={!drawerOpen}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        pointerEvents: drawerOpen ? "auto" : "none",
      }}
    >
      <div
        onClick={closeCart}
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(20,10,5,0.5)",
          opacity: drawerOpen ? 1 : 0,
          transition: "opacity 0.32s cubic-bezier(0.4,0,0.2,1)",
        }}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          height: "100%",
          width: "min(420px, 92vw)",
          background: "var(--mawa)",
          transform: drawerOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.32s cubic-bezier(0.4,0,0.2,1)",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-20px 0 40px -20px rgba(0,0,0,0.3)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 22px",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontWeight: 600,
                fontSize: 19,
                color: "var(--ink)",
              }}
            >
              Your Cart
            </div>
            <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>
              {lines.length} item{lines.length === 1 ? "" : "s"}
            </div>
          </div>
          <button
            aria-label="Close cart"
            onClick={closeCart}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              padding: 6,
              color: "var(--ink)",
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "8px 22px" }}>
          {lines.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--ink-soft)" }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 999,
                  background: "var(--mawa-2)",
                  color: "var(--kumkum)",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 14px",
                }}
              >
                <ShoppingBag size={28} />
              </div>
              <div style={{ fontWeight: 600, color: "var(--ink)" }}>Your cart is empty</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Add a sweet to get started.</div>
            </div>
          ) : (
            <>
              {bulkLines.length > 0 && (
                <div
                  className="am-drawer-bulk-banner"
                  style={{
                    background: "var(--rosewater, #FBEEEC)",
                    border: "1px solid var(--gold-soft)",
                    borderRadius: "var(--r)",
                    padding: "12px 14px",
                    margin: "12px 0 4px",
                    color: "var(--ink)",
                  }}
                >
                  <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <Gift
                      size={18}
                      style={{ color: "var(--kumkum)", flexShrink: 0, marginTop: 1 }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>
                        Bulk order savings unlocked
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>
                        5+ units qualify for event pricing and custom packaging. Minimum 20 units on
                        bulk orders.
                      </div>
                      <Link
                        to="/bulk-order"
                        onClick={closeCart}
                        style={{
                          display: "inline-block",
                          marginTop: 8,
                          color: "var(--kumkum)",
                          fontWeight: 700,
                          fontSize: 12.5,
                          textDecoration: "none",
                        }}
                      >
                        Learn about bulk pricing →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
              {lines.map((l) => (
                <div key={l.product.id} style={{ borderBottom: "1px solid var(--line)" }}>
                  <div
                    style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 0" }}
                  >
                    <div
                      style={{
                        width: 56,
                        height: 56,
                        borderRadius: 10,
                        background: "var(--mawa-2)",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                        overflow: "hidden",
                      }}
                    >
                      {l.product.image ? (
                        <img
                          src={l.product.image}
                          alt={l.product.name}
                          loading="lazy"
                          decoding="async"
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        <Thumb category={l.product.category} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "var(--ink)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {l.product.name} · {l.selectedVariant.label}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                        {l.selectedVariant.type === "pieces" ? "Pieces order" : "Weight order"}
                      </div>
                      <button
                        onClick={() => removeFromCart(l.product.id)}
                        style={{
                          background: "none",
                          border: "none",
                          padding: 0,
                          marginTop: 4,
                          fontSize: 11,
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
                        gap: 8,
                      }}
                    >
                      {isPieceVariant(l) ? (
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
                              fontSize: 12,
                              fontWeight: 600,
                              color: "var(--ink)",
                              background: "var(--mawa-2)",
                              padding: "4px 10px",
                              borderRadius: 999,
                            }}
                          >
                            {l.selectedVariant.label}
                          </span>
                          {l.product.sourceSlug && (
                            <Link
                              to="/product/$slug"
                              params={{ slug: l.product.sourceSlug }}
                              onClick={closeCart}
                              style={{
                                fontSize: 11,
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
                            border: "1.2px solid var(--line)",
                            borderRadius: 999,
                            padding: 2,
                          }}
                        >
                          <button
                            aria-label="Decrease quantity"
                            onClick={() => updateQty(l.product.id, l.quantity - 1)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 999,
                              border: "none",
                              background: "transparent",
                              color: "var(--kumkum)",
                              cursor: "pointer",
                              display: "grid",
                              placeItems: "center",
                            }}
                          >
                            <Minus size={12} />
                          </button>
                          <span
                            style={{
                              minWidth: 22,
                              textAlign: "center",
                              fontWeight: 700,
                              fontSize: 13,
                            }}
                          >
                            {l.quantity}
                          </span>
                          <button
                            aria-label="Increase quantity"
                            onClick={() => updateQty(l.product.id, l.quantity + 1)}
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: 999,
                              border: "none",
                              background: "transparent",
                              color: "var(--kumkum)",
                              cursor: "pointer",
                              display: "grid",
                              placeItems: "center",
                            }}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      )}
                      <div
                        style={{
                          fontFamily: "var(--font-serif)",
                          fontSize: 15,
                          fontWeight: 700,
                          color: "var(--ink)",
                        }}
                      >
                        ₹{l.selectedVariant.price * l.quantity}
                      </div>
                    </div>
                  </div>
                  {!isPieceVariant(l) && l.quantity >= BULK_THRESHOLD && (
                    <div
                      className="am-drawer-bulk-card"
                      style={{
                        background: "var(--rosewater, #FBEEEC)",
                        border: "1px solid var(--gold-soft)",
                        borderRadius: "var(--r)",
                        padding: "10px 12px",
                        margin: "0 0 12px 68px",
                        fontSize: 12.5,
                        color: "var(--ink)",
                      }}
                    >
                      <strong>Ordering {l.quantity}+?</strong> Bulk orders get up to 20% off.
                      <div style={{ fontSize: 11, color: "var(--ink-soft)", marginTop: 4 }}>
                        Minimum 20 units required on bulk orders.
                      </div>
                      <Link
                        to="/bulk-order"
                        onClick={closeCart}
                        style={{
                          display: "inline-block",
                          marginTop: 6,
                          color: "var(--kumkum)",
                          fontWeight: 700,
                          textDecoration: "none",
                        }}
                      >
                        Explore →
                      </Link>
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        {lines.length > 0 && (
          <div
            style={{
              borderTop: "1px solid var(--line)",
              padding: "18px 22px",
              background: "var(--white)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 14,
              }}
            >
              <span style={{ fontSize: 14, color: "var(--ink-soft)" }}>Subtotal</span>
              <span
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 22,
                  fontWeight: 700,
                  color: "var(--ink)",
                }}
              >
                ₹{subtotal}
              </span>
            </div>
            <Link
              to="/send-as-gifts"
              onClick={closeCart}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                marginBottom: 12,
                padding: "12px 16px",
                borderRadius: "var(--r)",
                background: "var(--rosewater)",
                border: "1.5px solid var(--kumkum)",
                textDecoration: "none",
                transition: "background 0.2s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--mawa-2)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "var(--rosewater)")}
            >
              <Gift size={20} style={{ color: "var(--kumkum)", flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    display: "block",
                    fontFamily: "var(--font-serif)",
                    fontSize: 15,
                    color: "var(--kumkum)",
                    fontWeight: 600,
                  }}
                >
                  Send to Multiple People
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 11.5,
                    color: "var(--ink-soft)",
                    marginTop: 1,
                  }}
                >
                  Split this order across different addresses
                </span>
              </span>
            </Link>
            <div style={{ display: "flex", gap: 10 }}>
              <Link
                to="/cart"
                onClick={closeCart}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  borderRadius: 999,
                  border: "1.4px solid var(--line)",
                  background: "var(--white)",
                  color: "var(--ink)",
                  fontWeight: 600,
                  fontSize: 14,
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => {
                  try {
                    sessionStorage.removeItem("am_gift_checkout");
                  } catch {}
                  closeCart();
                }}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  borderRadius: 999,
                  border: "none",
                  background: "var(--kumkum)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 14,
                  textAlign: "center",
                  textDecoration: "none",
                }}
              >
                Checkout →
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

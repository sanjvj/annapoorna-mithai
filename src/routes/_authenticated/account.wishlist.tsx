import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/context/CartContext";
import { useProducts } from "@/hooks/useProducts";
import { Heart } from "lucide-react";

export const Route = createFileRoute("/_authenticated/account/wishlist")({
  component: AccountWishlist,
});

function AccountWishlist() {
  const { wishlist, toggleWishlist, addToCart } = useCart();
  const { products, isLoading } = useProducts();
  const saved = products.filter((p) => wishlist.has(p.id));

  if (isLoading)
    return (
      <Card>
        <p>Loading…</p>
      </Card>
    );

  if (saved.length === 0) {
    return (
      <Card>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <Heart size={32} color="var(--ink-2)" style={{ margin: "0 auto" }} />
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 22,
              fontWeight: 700,
              color: "var(--ink)",
              marginTop: 12,
            }}
          >
            Your wishlist is empty
          </h2>
          <p style={{ fontSize: 14, color: "var(--ink-2)", marginTop: 6 }}>
            Tap the heart on any product to save it for later.
          </p>
          <Link
            to="/shop"
            style={{
              display: "inline-block",
              marginTop: 16,
              padding: "10px 18px",
              background: "var(--kumkum)",
              color: "var(--white)",
              borderRadius: 10,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Browse the shop
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div style={{ display: "grid", gap: 12 }}>
      {saved.map((p) => (
        <div
          key={p.id}
          style={{
            background: "var(--white)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r)",
            padding: 14,
            display: "flex",
            gap: 14,
            alignItems: "center",
          }}
        >
          {p.image && (
            <img
              src={p.image}
              alt={p.name}
              width={72}
              height={72}
              loading="lazy"
              decoding="async"
              style={{ borderRadius: 8, objectFit: "cover" }}
            />
          )}
          <div style={{ flex: 1 }}>
            <Link
              to="/product/$slug"
              params={{ slug: p.slug }}
              style={{ fontWeight: 600, color: "var(--ink)" }}
            >
              {p.name}
            </Link>
            <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 2 }}>₹{p.price}</p>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => addToCart(p)}
              style={{
                padding: "8px 14px",
                borderRadius: 10,
                border: "none",
                background: "var(--kumkum)",
                color: "var(--white)",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Add to cart
            </button>
            <button
              onClick={() => toggleWishlist(p.id)}
              style={{
                padding: "8px 12px",
                borderRadius: 10,
                border: "1px solid var(--line)",
                background: "var(--white)",
                color: "var(--ink)",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r)",
        padding: 24,
      }}
    >
      {children}
    </div>
  );
}

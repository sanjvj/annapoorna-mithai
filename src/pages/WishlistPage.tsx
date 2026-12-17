import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/components/brand/Toast";
import { useCart } from "@/context/CartContext";
import { useAddToCartAnimation } from "@/hooks/useAddToCartAnimation";
import { type Category, type Product } from "@/data/mockData";
import { useProducts } from "@/hooks/useProducts";

function SweetIcon({ category, size = 56 }: { category: Category; size?: number }) {
  const fill =
    category === "sweets"
      ? "#c98a2b"
      : category === "savouries"
        ? "#9b6a1f"
        : category === "healthy"
          ? "#c8aa72"
          : "#A21B1B";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="22" fill={fill} opacity="0.85" />
    </svg>
  );
}

export default function WishlistPage() {
  const { wishlist } = useCart();
  const { products } = useProducts();
  const items = products.filter((p) => wishlist.has(p.id));

  if (items.length === 0) {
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
              width: 96,
              height: 96,
              borderRadius: 999,
              background: "var(--rosewater)",
              color: "var(--kumkum)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 22px",
            }}
          >
            <Heart size={44} strokeWidth={1.6} />
          </div>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 36,
              fontWeight: 600,
              color: "var(--ink)",
            }}
          >
            Your wishlist is empty
          </h1>
          <p style={{ color: "var(--ink-soft)", marginTop: 10, fontSize: 15 }}>
            Start saving your favourites.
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
          }}
        >
          Your Wishlist
        </h1>
        <p style={{ color: "var(--ink-soft)", marginTop: 6, fontSize: 14 }}>
          {items.length} item{items.length === 1 ? "" : "s"} saved
        </p>

        <div className="am-wish-grid" style={{ marginTop: 28 }}>
          {items.map((p) => (
            <WishlistItem key={p.id} p={p} />
          ))}
        </div>
      </section>
      <style>{`
        .am-wish-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        @media (max-width: 1024px) { .am-wish-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 720px) { .am-wish-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 480px) { .am-wish-grid { grid-template-columns: 1fr; } }
      `}</style>
    </Layout>
  );
}

function WishlistItem({ p }: { p: Product }) {
  const { toggleWishlist, addToCart } = useCart();
  const { show } = useToast();
  const imageRef = useRef<HTMLDivElement | null>(null);
  const { triggerAnimation } = useAddToCartAnimation();
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Link to="/product/$slug" params={{ slug: p.slug }} style={{ display: "block" }}>
        <div
          ref={imageRef}
          style={{
            aspectRatio: "1 / 1",
            background:
              "radial-gradient(circle at 50% 42%, var(--mawa), var(--mawa-2) 70%, #ecdcbb)",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          {p.image ? (
            <img
              src={p.image}
              alt={p.name}
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <SweetIcon category={p.category} />
          )}
        </div>
      </Link>
      <button
        aria-label="Remove from wishlist"
        onClick={() => {
          toggleWishlist(p.id);
          show(`${p.name} removed from wishlist`);
        }}
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          width: 34,
          height: 34,
          borderRadius: 999,
          border: "none",
          background: "rgba(255,253,248,0.92)",
          color: "var(--kumkum)",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
        }}
      >
        <Heart size={16} fill="currentColor" />
      </button>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <div style={{ fontSize: 15.5, fontWeight: 600, color: "var(--ink)" }}>{p.name}</div>
        <div style={{ fontSize: 12.5, color: "var(--ink-soft)" }}>{p.weight}</div>
        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 19,
              fontWeight: 700,
              color: "var(--ink)",
            }}
          >
            ₹{p.price}
          </span>
          <button
            onClick={() => {
              triggerAnimation(imageRef.current);
              addToCart(p);
              show(`${p.name} added to cart`);
            }}
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              background: "var(--kumkum)",
              color: "#fff",
              border: "none",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

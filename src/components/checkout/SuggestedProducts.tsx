import { useCart } from "@/context/CartContext";
import { useProducts } from "@/hooks/useProducts";
import { ProductCard } from "@/pages/ShopPage";
import type { Product } from "@/data/mockData";

interface Props {
  limit?: number;
  title?: string;
  subtitle?: string;
}

export function SuggestedProducts({
  limit = 4,
  title = "You may also like",
  subtitle = "Add a little more to your order — don't miss these favourites.",
}: Props) {
  const { cart } = useCart();
  const { products } = useProducts();

  const lines = Object.values(cart);
  const inCartIds = new Set(lines.map((l) => l.product.sourceSlug || l.product.slug));
  const suggestions: Product[] = products.filter((p) => !inCartIds.has(p.slug)).slice(0, limit);

  if (suggestions.length === 0) return null;

  return (
    <section style={{ marginTop: 56 }}>
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 26,
          fontWeight: 600,
          color: "var(--ink)",
          marginBottom: 6,
        }}
      >
        {title}
      </h2>
      <p style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 20 }}>{subtitle}</p>
      <div className="am-suggest-grid">
        {suggestions.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
      <style>{`
        .am-suggest-grid { display: grid; grid-template-columns: repeat(${limit}, 1fr); gap: 18px; }
        @media (max-width: 900px) {
          .am-suggest-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </section>
  );
}

import { useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Search, SlidersHorizontal, X, Heart } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Eyebrow, Button } from "@/components/brand";
import { useToast } from "@/components/brand/Toast";
import { useCart } from "@/context/CartContext";
import { useAddToCartAnimation } from "@/hooks/useAddToCartAnimation";
import { type Product, type Category, variantSummary } from "@/data/mockData";
import { useProducts } from "@/hooks/useProducts";
import { ProductCardImage } from "@/components/ProductCardImage";
import { HealthLabel } from "@/components/HealthLabel";
import { DietLabel } from "@/components/DietLabel";
import {
  getCardVariantChoices,
  toSelectedVariant,
  type ProductVariantChoice,
} from "@/lib/productVariants";

type PriceBucket = "all" | "under200" | "200to500" | "above500";
type SortKey = "featured" | "price-asc" | "price-desc" | "newest" | "rating";

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "sweets", label: "Sweets" },
  { value: "savouries", label: "Savouries" },
  { value: "healthy", label: "Healthy Snacks" },
  { value: "gifts", label: "Gift Boxes" },
];

const PRICE_OPTIONS: { value: PriceBucket; label: string }[] = [
  { value: "all", label: "All prices" },
  { value: "under200", label: "Under ₹200" },
  { value: "200to500", label: "₹200 – ₹500" },
  { value: "above500", label: "Above ₹500" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Top Rated" },
];

/* ---------- Simple sweet SVG (placeholder image) ---------- */
function SweetIcon({ category, size = 56 }: { category: Category; size?: number }) {
  if (category === "sweets") {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <defs>
          <radialGradient id="s-lad" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#fff2c8" />
            <stop offset="100%" stopColor="#c98a2b" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="34" r="22" fill="url(#s-lad)" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <circle
              key={i}
              cx={32 + Math.cos(a) * 16}
              cy={34 + Math.sin(a) * 16}
              r="2"
              fill="#b06a1a"
              opacity="0.5"
            />
          );
        })}
      </svg>
    );
  }
  if (category === "savouries") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        stroke="#9b6a1f"
        strokeWidth="2.6"
        strokeLinecap="round"
      >
        <path d="M32 32 m -3 0 a 3 3 0 1 1 6 0 a 3 3 0 1 1 -6 0" />
        <path d="M32 32 m -8 0 a 8 8 0 1 1 16 0 a 8 8 0 1 1 -16 0" />
        <path d="M32 32 m -14 0 a 14 14 0 1 1 28 0 a 14 14 0 1 1 -28 0" />
        <path d="M32 32 m -20 0 a 20 20 0 1 1 40 0 a 20 20 0 1 1 -40 0" opacity="0.85" />
      </svg>
    );
  }
  if (category === "healthy") {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <defs>
          <radialGradient id="s-ped" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#fff8e6" />
            <stop offset="100%" stopColor="#c8aa72" />
          </radialGradient>
        </defs>
        <ellipse cx="32" cy="34" rx="22" ry="18" fill="url(#s-ped)" />
        <circle cx="32" cy="30" r="3" fill="#7A1212" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <rect
        x="10"
        y="22"
        width="44"
        height="32"
        rx="4"
        fill="#fff"
        stroke="#A21B1B"
        strokeWidth="1.6"
      />
      <rect x="10" y="22" width="44" height="8" fill="#A21B1B" />
      <rect x="29" y="22" width="6" height="32" fill="#E3C766" />
      <path d="M32 22 c -6 -10 -16 -6 -10 0 z" fill="#E3C766" />
      <path d="M32 22 c 6 -10 16 -6 10 0 z" fill="#E3C766" />
    </svg>
  );
}

/* ---------- Product card ---------- */
export function ProductCard({ p }: { p: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const { show } = useToast();
  const wished = wishlist.has(p.id);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const { triggerAnimation } = useAddToCartAnimation();

  // Build a unified variant list (weights preferred, else pieces)
  const variants: ProductVariantChoice[] = useMemo(() => getCardVariantChoices(p), [p]);

  const visiblePills = variants.slice(0, 3);
  const extraCount = Math.max(0, variants.length - 3);

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    () => (variants.find((v) => v.available) ?? variants[0])?.variantId ?? null,
  );
  const [shake, setShake] = useState(false);

  const selected = variants.find((v) => v.variantId === selectedVariantId) ?? null;
  const price = selected?.price ?? p.price;

  const handleAdd = () => {
    if (variants.length === 0) {
      triggerAnimation(imageRef.current);
      addToCart(p);
      show(`${p.name} added to cart`);
      return;
    }
    if (!selected) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      show("Please select a size");
      return;
    }
    triggerAnimation(imageRef.current);
    addToCart(p, 1, toSelectedVariant(selected));
    show(`${p.name} · ${selected.label} added to cart`);
  };

  return (
    <div
      className="am-prod-card"
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        transition: "transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease",
      }}
    >
      <Link
        to="/product/$slug"
        params={{ slug: p.slug }}
        style={{ display: "block", position: "relative" }}
      >
        <div
          ref={imageRef}
          style={{
            aspectRatio: "1 / 1",
            background:
              "radial-gradient(circle at 50% 42%, var(--mawa), var(--mawa-2) 70%, #ecdcbb)",
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
            position: "relative",
          }}
        >
          <ProductCardImage product={p} fallback={<SweetIcon category={p.category} />} />
          <button
            aria-label="Toggle wishlist"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(p.id);
            }}
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              zIndex: 2,
              width: 36,
              height: 36,
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.5)",
              background: "rgba(255,253,248,0.55)",
              color: wished ? "var(--kumkum)" : "var(--ink-soft)",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
              backdropFilter: "blur(14px) saturate(160%)",
              boxShadow: "0 4px 14px -6px rgba(20,12,4,0.25), inset 0 1px 0 rgba(255,255,255,0.6)",
              transition: "background 0.2s ease, color 0.2s ease, transform 0.2s ease",
            }}
          >
            <Heart size={16} fill={wished ? "currentColor" : "none"} />
          </button>
          <div
            style={{
              position: "absolute",
              bottom: 12,
              left: 12,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 6,
              zIndex: 1,
              maxWidth: "calc(100% - 24px)",
            }}
          >
            <HealthLabel grade={p.healthGrade} label={p.healthLabel} />
            <DietLabel diet={p.diet ?? "non-vegan"} />
            {p.tag && (
              <span
                style={{
                  background: "rgba(232,148,26,0.75)",
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "5px 9px",
                  borderRadius: 999,
                  letterSpacing: "0.04em",
                  backdropFilter: "blur(14px) saturate(160%)",
                  border: "1px solid rgba(255,255,255,0.4)",
                  boxShadow:
                    "0 4px 14px -6px rgba(20,12,4,0.25), inset 0 1px 0 rgba(255,255,255,0.45)",
                }}
              >
                {p.tag}
              </span>
            )}
          </div>
        </div>
      </Link>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
        <div style={{ fontSize: 15.5, fontWeight: 600, color: "var(--ink)" }}>{p.name}</div>
        {variants.length <= 1 && (
          <div style={{ fontSize: 11, color: "var(--ink-soft)" }}>{variantSummary(p)}</div>
        )}
        {variants.length > 1 && (
          <div
            className={shake ? "am-shake" : undefined}
            style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}
          >
            {visiblePills.map((v) => {
              const sel = v.variantId === selectedVariantId;
              const oos = !v.available;
              return (
                <button
                  key={v.variantId}
                  type="button"
                  disabled={oos}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedVariantId(v.variantId);
                  }}
                  style={{
                    fontSize: 11,
                    padding: "3px 8px",
                    borderRadius: 999,
                    border: sel ? "1px solid var(--kumkum)" : "1px solid var(--line)",
                    background: sel ? "var(--kumkum)" : "var(--white)",
                    color: sel ? "#fff" : "var(--ink)",
                    cursor: oos ? "not-allowed" : "pointer",
                    opacity: oos ? 0.4 : 1,
                    textDecoration: oos ? "line-through" : "none",
                    fontWeight: 600,
                  }}
                >
                  {v.label}
                </button>
              );
            })}
            {extraCount > 0 && (
              <Link
                to="/product/$slug"
                params={{ slug: p.slug }}
                style={{ fontSize: 11, color: "var(--ink-soft)", textDecoration: "none" }}
              >
                +{extraCount} more
              </Link>
            )}
          </div>
        )}
        {p.reviewCount > 0 && (
          <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>
            {p.rating}★ ({p.reviewCount})
          </div>
        )}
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
          <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
            <span
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 19,
                fontWeight: 700,
                color: "var(--ink)",
              }}
            >
              ₹{price}
            </span>
            {selected?.originalPrice && (
              <span
                style={{ fontSize: 13, color: "var(--ink-soft)", textDecoration: "line-through" }}
              >
                ₹{selected.originalPrice}
              </span>
            )}
            {!selected && p.originalPrice && (
              <span
                style={{ fontSize: 13, color: "var(--ink-soft)", textDecoration: "line-through" }}
              >
                ₹{p.originalPrice}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            className="am-add-btn"
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              background: "var(--mawa)",
              color: "var(--kumkum)",
              border: "none",
              boxShadow: "inset 0 0 0 1.4px var(--gold-soft)",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              transition: "background 0.2s ease, color 0.2s ease",
            }}
          >
            Add +
          </button>
        </div>
      </div>
      <style>{`
        .am-prod-card:hover { transform: translateY(-4px); box-shadow: var(--shadow); border-color: var(--gold-soft); }
        .am-add-btn:hover { background: var(--kumkum) !important; color: #fff !important; }
        .am-prod-card button[aria-label="Toggle wishlist"]:hover { background: var(--kumkum) !important; color: #fff !important; transform: scale(1.08); }
        @keyframes am-shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
        .am-shake { animation: am-shake 0.4s ease; }
      `}</style>
    </div>
  );
}

/* ---------- Filter sidebar (shared between desktop sidebar + mobile drawer) ---------- */
const sectionHeading: CSSProperties = {
  fontSize: 13,
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: "var(--ink-soft)",
  fontWeight: 700,
  marginBottom: 14,
};
const divider: CSSProperties = { height: 1, background: "var(--line)", margin: "22px 0" };
const checkRow: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  fontSize: 14,
  fontWeight: 500,
  color: "var(--ink)",
  cursor: "pointer",
  padding: "6px 0",
};

interface FilterState {
  categories: Set<Category>;
  price: PriceBucket;
  topRated: boolean;
  inStock: boolean;
}

function FilterPanel({
  state,
  setState,
  anyActive,
  onClear,
}: {
  state: FilterState;
  setState: (s: FilterState) => void;
  anyActive: boolean;
  onClear: () => void;
}) {
  const allChecked = state.categories.size === 0;
  const toggleCategory = (c: Category) => {
    const next = new Set(state.categories);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    setState({ ...state, categories: next });
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 22,
        }}
      >
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 22,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          Filters
        </h2>
        {anyActive && (
          <button
            onClick={onClear}
            style={{
              background: "none",
              border: "none",
              color: "var(--kumkum)",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              padding: 0,
            }}
          >
            Clear all
          </button>
        )}
      </div>

      <div>
        <div style={sectionHeading}>Category</div>
        <label style={checkRow}>
          <input
            type="checkbox"
            checked={allChecked}
            onChange={() => setState({ ...state, categories: new Set() })}
            style={{ accentColor: "var(--kumkum)", width: 16, height: 16 }}
          />
          All categories
        </label>
        {CATEGORY_OPTIONS.map((c) => (
          <label key={c.value} style={checkRow}>
            <input
              type="checkbox"
              checked={state.categories.has(c.value)}
              onChange={() => toggleCategory(c.value)}
              style={{ accentColor: "var(--kumkum)", width: 16, height: 16 }}
            />
            {c.label}
          </label>
        ))}
      </div>

      <div style={divider} />

      <div>
        <div style={sectionHeading}>Price</div>
        {PRICE_OPTIONS.map((p) => (
          <label key={p.value} style={checkRow}>
            <input
              type="radio"
              name="price"
              checked={state.price === p.value}
              onChange={() => setState({ ...state, price: p.value })}
              style={{ accentColor: "var(--kumkum)", width: 16, height: 16 }}
            />
            {p.label}
          </label>
        ))}
      </div>

      <div style={divider} />

      <div>
        <div style={sectionHeading}>Rating</div>
        <label style={checkRow}>
          <input
            type="checkbox"
            checked={state.topRated}
            onChange={(e) => setState({ ...state, topRated: e.target.checked })}
            style={{ accentColor: "var(--kumkum)", width: 16, height: 16 }}
          />
          4★ &amp; above
        </label>
      </div>

      <div style={divider} />

      <div>
        <div style={sectionHeading}>Availability</div>
        <label style={checkRow}>
          <input
            type="checkbox"
            checked={state.inStock}
            onChange={(e) => setState({ ...state, inStock: e.target.checked })}
            style={{ accentColor: "var(--kumkum)", width: 16, height: 16 }}
          />
          In stock only
        </label>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */
export function ShopPage({ category }: { category?: string } = {}) {
  const { products } = useProducts();
  const initialCategories = useMemo<Set<Category>>(() => {
    if (!category) return new Set();
    const map: Record<string, Category> = {
      sweets: "sweets",
      savouries: "savouries",
      healthy: "healthy",
      gifts: "gifts",
    };
    const c = map[category];
    return c ? new Set([c]) : new Set();
  }, [category]);

  const [filters, setFilters] = useState<FilterState>({
    categories: initialCategories,
    price: "all",
    topRated: false,
    inStock: false,
  });
  const [sort, setSort] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const anyActive =
    filters.categories.size > 0 ||
    filters.price !== "all" ||
    filters.topRated ||
    filters.inStock ||
    query.trim().length > 0;

  const clearAll = () => {
    setFilters({ categories: new Set(), price: "all", topRated: false, inStock: false });
    setQuery("");
  };

  const filtered = useMemo(() => {
    let list = products.slice();

    if (filters.categories.size > 0) list = list.filter((p) => filters.categories.has(p.category));

    if (filters.price !== "all") {
      list = list.filter((p) => {
        if (filters.price === "under200") return p.price < 200;
        if (filters.price === "200to500") return p.price >= 200 && p.price <= 500;
        if (filters.price === "above500") return p.price > 500;
        return true;
      });
    }

    if (filters.topRated) list = list.filter((p) => p.rating >= 4);
    if (filters.inStock) list = list.filter((p) => p.inStock);

    const q = query.trim().toLowerCase();
    if (q)
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q),
      );

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list.reverse();
        break;
      case "featured":
      default:
        list.sort((a, b) => (a.tag === "Bestseller" ? -1 : 0) - (b.tag === "Bestseller" ? -1 : 0));
    }
    return list;
  }, [filters, query, sort, products]);

  const categoryTitle =
    filters.categories.size === 1
      ? (CATEGORY_OPTIONS.find((c) => c.value === Array.from(filters.categories)[0])?.label ??
        "Shop")
      : "All products";

  return (
    <Layout>
      <section
        style={{
          maxWidth: "var(--maxw)",
          margin: "0 auto",
          padding: "clamp(32px,5vw,56px) var(--pad)",
        }}
      >
        <Eyebrow label="Shop" />
        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(32px,4.4vw,52px)",
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            marginTop: 12,
            color: "var(--ink)",
          }}
        >
          {categoryTitle}
        </h1>
        <p style={{ color: "var(--ink-soft)", marginTop: 8, maxWidth: "52ch" }}>
          Freshly handmade sweets and savouries from our Madurai kitchen. Filter by category, price
          or rating.
        </p>

        <div className="am-shop-grid">
          {/* Sidebar — desktop only */}
          <aside className="am-shop-sidebar">
            <div
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-lg)",
                padding: 24,
                position: "sticky",
                top: 96,
              }}
            >
              <FilterPanel
                state={filters}
                setState={setFilters}
                anyActive={anyActive}
                onClear={clearAll}
              />
            </div>
          </aside>

          <div>
            {/* Top bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                flexWrap: "wrap",
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                Showing <strong style={{ color: "var(--ink)" }}>{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "product" : "products"}
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <button
                  className="am-mobile-filters"
                  onClick={() => setDrawerOpen(true)}
                  style={{
                    display: "none",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 16px",
                    borderRadius: 999,
                    background: "transparent",
                    color: "var(--kumkum)",
                    border: "1.6px solid var(--kumkum)",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  <SlidersHorizontal size={16} /> Filters
                </button>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  style={{
                    border: "1px solid var(--line)",
                    borderRadius: 10,
                    padding: "10px 14px",
                    background: "var(--white)",
                    color: "var(--ink)",
                    fontFamily: "inherit",
                    fontSize: 14,
                    cursor: "pointer",
                  }}
                >
                  {SORT_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Search bar */}
            <div style={{ position: "relative", marginBottom: 24 }}>
              <Search
                size={18}
                style={{
                  position: "absolute",
                  left: 16,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--ink-soft)",
                }}
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search sweets, savouries, gifts…"
                style={{
                  width: "100%",
                  border: "1px solid var(--line)",
                  borderRadius: 999,
                  padding: "12px 18px 12px 44px",
                  background: "var(--white)",
                  fontFamily: "inherit",
                  fontSize: 14,
                  color: "var(--ink)",
                  outline: "none",
                }}
              />
            </div>

            {/* Grid or empty */}
            {filtered.length > 0 ? (
              <div className="am-shop-prod-grid">
                {filtered.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            ) : (
              <EmptyState onClear={clearAll} />
            )}
          </div>
        </div>
      </section>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(42,26,18,0.4)",
            zIndex: 100,
            display: "flex",
            alignItems: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--white)",
              width: "100%",
              maxHeight: "80vh",
              overflowY: "auto",
              borderTopLeftRadius: 22,
              borderTopRightRadius: 22,
              padding: 24,
              animation: "am-drawer-up 0.25s ease",
            }}
          >
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: -10 }}>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--ink)",
                  cursor: "pointer",
                  padding: 6,
                }}
              >
                <X size={22} />
              </button>
            </div>
            <FilterPanel
              state={filters}
              setState={setFilters}
              anyActive={anyActive}
              onClear={clearAll}
            />
            <div style={{ marginTop: 24 }}>
              <Button
                variant="primary"
                style={{ width: "100%" }}
                onClick={() => setDrawerOpen(false)}
              >
                Show {filtered.length} products
              </Button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .am-shop-grid {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 36px;
          margin-top: 36px;
          align-items: start;
        }
        .am-shop-prod-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }
        @media (max-width: 1100px) {
          .am-shop-prod-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .am-shop-grid { grid-template-columns: 1fr; gap: 20px; }
          .am-shop-sidebar { display: none; }
          .am-mobile-filters { display: inline-flex !important; }
          .am-shop-prod-grid { grid-template-columns: 1fr 1fr; gap: 16px; }
        }
        @media (max-width: 460px) {
          .am-shop-prod-grid { grid-template-columns: 1fr; }
        }
        @keyframes am-drawer-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
      `}</style>
    </Layout>
  );
}

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "64px 24px",
        background: "var(--white)",
        border: "1px dashed var(--line)",
        borderRadius: "var(--r-lg)",
      }}
    >
      <svg width="92" height="92" viewBox="0 0 96 96" style={{ margin: "0 auto 18px" }}>
        <ellipse cx="48" cy="62" rx="34" ry="10" fill="var(--mawa-2)" />
        <path
          d="M14 50 Q 48 90 82 50 Z"
          fill="var(--mawa)"
          stroke="var(--gold-soft)"
          strokeWidth="1.6"
        />
        <path
          d="M14 50 Q 48 36 82 50"
          fill="none"
          stroke="var(--ink-soft)"
          strokeWidth="1.4"
          opacity="0.5"
        />
        <circle cx="36" cy="46" r="4" fill="var(--saffron)" />
        <circle cx="50" cy="44" r="4" fill="var(--kumkum)" />
        <circle cx="62" cy="46" r="4" fill="var(--gold)" />
      </svg>
      <h3
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 22,
          fontWeight: 700,
          color: "var(--ink)",
        }}
      >
        No products found
      </h3>
      <p style={{ color: "var(--ink-soft)", marginTop: 8, fontSize: 14 }}>
        Try adjusting your filters or search.
      </p>
      <div style={{ marginTop: 22 }}>
        <Button variant="primary" onClick={onClear}>
          Clear Filters
        </Button>
      </div>
    </div>
  );
}

export default ShopPage;

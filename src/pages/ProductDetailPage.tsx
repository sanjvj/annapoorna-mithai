import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Heart, Minus, Plus, Star, Truck, Package, ShieldCheck, AlertTriangle } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Eyebrow } from "@/components/brand";
import { useToast } from "@/components/brand/Toast";
import { useCart } from "@/context/CartContext";
import { useAddToCartAnimation } from "@/hooks/useAddToCartAnimation";
import { reviews, type Category, type Product, variantSummary } from "@/data/mockData";
import { useProducts, useProduct } from "@/hooks/useProducts";
import { useAuth } from "@/hooks/useAuth";
import { getTasteProfile, recordView, listRecentlyViewed } from "@/lib/personalization.functions";
import { ProductReviews } from "@/components/reviews/ProductReviews";
import { ProductCardImage } from "@/components/ProductCardImage";
import { HealthLabelRow } from "@/components/HealthLabel";
import { DietLabelRow } from "@/components/DietLabel";
import { ProductGallery } from "@/components/ProductGallery";
import { NutritionSection } from "@/components/NutritionSection";
import { toSelectedVariant, type ProductVariantChoice } from "@/lib/productVariants";

const CATEGORY_LABEL: Record<Category, string> = {
  sweets: "Sweets",
  savouries: "Savouries",
  healthy: "Healthy Snacks",
  gifts: "Gift Boxes",
};

/* ---------- Sweet illustration ---------- */
function SweetIcon({ category, size = 56 }: { category: Category; size?: number }) {
  if (category === "sweets") {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <defs>
          <radialGradient id="pd-s-lad" cx="40%" cy="35%">
            <stop offset="0%" stopColor="#fff2c8" />
            <stop offset="100%" stopColor="#c98a2b" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="34" r="22" fill="url(#pd-s-lad)" />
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
          <radialGradient id="pd-s-ped" cx="50%" cy="40%">
            <stop offset="0%" stopColor="#fff8e6" />
            <stop offset="100%" stopColor="#c8aa72" />
          </radialGradient>
        </defs>
        <ellipse cx="32" cy="34" rx="22" ry="18" fill="url(#pd-s-ped)" />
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

/* ---------- Stars row ---------- */
function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2, color: "var(--saffron)" }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          fill={i <= Math.round(rating) ? "currentColor" : "none"}
          strokeWidth={1.6}
        />
      ))}
    </span>
  );
}

/* ---------- Product card (related) ---------- */
function MiniProductCard({ p }: { p: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const { show } = useToast();
  const wished = wishlist.has(p.id);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const { triggerAnimation } = useAddToCartAnimation();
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
        </div>
      </Link>
      <button
        aria-label="Toggle wishlist"
        onClick={() => toggleWishlist(p.id)}
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          width: 34,
          height: 34,
          borderRadius: 999,
          border: "none",
          background: "rgba(255,253,248,0.92)",
          color: wished ? "var(--kumkum)" : "var(--ink-soft)",
          cursor: "pointer",
          display: "grid",
          placeItems: "center",
        }}
      >
        <Heart size={16} fill={wished ? "currentColor" : "none"} />
      </button>
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        <div style={{ fontSize: 15.5, fontWeight: 600, color: "var(--ink)" }}>{p.name}</div>
        <div style={{ fontSize: 11, color: "var(--ink-soft)" }}>{variantSummary(p)}</div>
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
    </div>
  );
}

const TABS = ["Description", "Ingredients", "Delivery & Returns"] as const;
type TabKey = (typeof TABS)[number];
type OrderMode = "weight" | "pieces";

export default function ProductDetailPage({ slug }: { slug: string }) {
  const { product, isLoading } = useProduct(slug);
  const { products: allProducts } = useProducts();
  const { isAuthenticated } = useAuth();

  const { addToCart, toggleWishlist, wishlist } = useCart();
  const { show } = useToast();
  const mainImageRef = useRef<HTMLDivElement | null>(null);
  const { triggerAnimation } = useAddToCartAnimation();

  const [mode, setMode] = useState<OrderMode>("weight");
  const [weightVariantId, setWeightVariantId] = useState<string | null>(null);
  const [pieceVariantId, setPieceVariantId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<TabKey>("Description");
  const [shake, setShake] = useState(false);
  const [bulkDismissed, setBulkDismissed] = useState(false);

  // Initialize selection when product loads.
  useEffect(() => {
    if (!product) return;
    setMode(product.orderType === "pieces" ? "pieces" : "weight");
    setWeightVariantId(null);
    setPieceVariantId(null);
    setQty(1);
  }, [product?.id]);

  // Personalization
  const recordViewFn = useServerFn(recordView);
  const tasteFn = useServerFn(getTasteProfile);
  const recentlyViewedFn = useServerFn(listRecentlyViewed);
  const { data: taste } = useQuery({
    queryKey: ["taste-profile"],
    queryFn: () => tasteFn(),
    enabled: isAuthenticated,
  });
  const { data: recentSlugs } = useQuery({
    queryKey: ["recently-viewed"],
    queryFn: () => recentlyViewedFn(),
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (isAuthenticated && slug) {
      recordViewFn({ data: { product_handle: slug } }).catch(() => {});
    }
  }, [slug, isAuthenticated, recordViewFn]);

  if (!product) {
    return (
      <Layout>
        <section
          style={{
            maxWidth: "var(--maxw)",
            margin: "0 auto",
            padding: "80px var(--pad)",
            textAlign: "center",
          }}
        >
          <Eyebrow label={isLoading ? "Loading" : "Not found"} />
          <h1 style={{ fontFamily: "var(--font-serif)", fontSize: 40, marginTop: 12 }}>
            {isLoading ? "Loading product…" : "We couldn't find that sweet"}
          </h1>
          {!isLoading && (
            <>
              <p style={{ color: "var(--ink-soft)", marginTop: 10 }}>
                The product you're looking for may have moved.
              </p>
              <Link
                to="/shop"
                style={{
                  color: "var(--kumkum)",
                  fontWeight: 600,
                  marginTop: 18,
                  display: "inline-block",
                }}
              >
                ← Back to Shop
              </Link>
            </>
          )}
        </section>
      </Layout>
    );
  }

  const wished = wishlist.has(product.id);
  const related = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);
  const avgRating = product.rating;

  // Selected variant resolution
  const weightSel = product.weightVariants.find((v) => v.variantId === weightVariantId) ?? null;
  const pieceSel = product.pieceVariants.find((v) => v.variantId === pieceVariantId) ?? null;
  const activeSel = mode === "weight" ? weightSel : pieceSel;
  const activeVariants = mode === "weight" ? product.weightVariants : product.pieceVariants;
  const hasVariants = activeVariants.length > 0;
  const displayPrice = activeSel?.price ?? product.price;
  const displayOriginal = mode === "weight" ? weightSel?.originalPrice : undefined;
  const displayDiscount = displayOriginal
    ? Math.round(((displayOriginal - displayPrice) / displayOriginal) * 100)
    : 0;
  const lowestPrice = hasVariants ? Math.min(...activeVariants.map((v) => v.price)) : product.price;

  const handleAddToCart = () => {
    if (hasVariants && !activeSel) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      show("Please select a size");
      return;
    }
    const cartQty = mode === "pieces" ? 1 : qty;
    const variantLabel = activeSel?.label ?? product.weight;
    const selectedVariant = activeSel
      ? toSelectedVariant({
          variantId: activeSel.variantId,
          label: activeSel.label,
          type: mode,
          price: activeSel.price,
          originalPrice: mode === "weight" ? weightSel?.originalPrice : undefined,
          available: activeSel.available,
        } satisfies ProductVariantChoice)
      : undefined;
    triggerAnimation(mainImageRef.current);
    addToCart(product, cartQty, selectedVariant);
    show(`${product.name}${variantLabel ? ` · ${variantLabel}` : ""} added to cart`);
  };

  // Allergen matches: very simple keyword scan against product text
  const ALLERGEN_KEYWORDS: Record<string, string[]> = {
    nuts: ["nut", "almond", "badam", "cashew", "kaju", "pista", "pistachio", "walnut", "akhrot"],
    dairy: ["milk", "ghee", "khoya", "khoa", "mawa", "paneer", "butter", "cream", "dairy"],
    gluten: ["wheat", "atta", "maida", "flour", "gluten", "semolina", "rava", "suji"],
    soy: ["soy", "soya"],
    sesame: ["sesame", "til", "gingelly"],
  };
  const textToScan =
    `${product.name} ${product.description ?? ""} ${product.ingredients ?? ""}`.toLowerCase();
  const matchedAllergens = (taste?.allergens ?? []).filter((a) => {
    const words = ALLERGEN_KEYWORDS[a] ?? [a];
    return words.some((w) => textToScan.includes(w));
  });

  const recentProducts = (recentSlugs ?? [])
    .filter((s) => s !== product.slug)
    .map((s) => allProducts.find((p) => p.slug === s))
    .filter(Boolean)
    .slice(0, 4) as Product[];

  const crumbStyle: CSSProperties = {
    fontSize: 13,
    color: "var(--ink-soft)",
    textDecoration: "none",
  };
  const crumbSep: CSSProperties = { color: "var(--ink-soft)", padding: "0 8px", fontSize: 13 };

  return (
    <Layout>
      <section
        style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: "28px var(--pad) 80px" }}
      >
        {/* Breadcrumb */}
        <nav style={{ marginBottom: 24 }}>
          <Link to="/" style={crumbStyle} className="am-crumb">
            Home
          </Link>
          <span style={crumbSep}>›</span>
          <Link to="/shop" style={crumbStyle} className="am-crumb">
            Shop
          </Link>
          <span style={crumbSep}>›</span>
          <Link
            to="/shop/$category"
            params={{ category: product.category }}
            style={crumbStyle}
            className="am-crumb"
          >
            {CATEGORY_LABEL[product.category]}
          </Link>
          <span style={crumbSep}>›</span>
          <span style={{ ...crumbStyle, color: "var(--ink)" }}>{product.name}</span>
        </nav>

        {/* Two-column */}
        <div className="am-pdp-grid">
          {/* Left: gallery */}
          <div>
            <ProductGallery
              product={product}
              fallback={<SweetIcon category={product.category} size={72} />}
              mainImageRef={mainImageRef}
            />
            {product.nutritionImage && (
              <NutritionSection image={product.nutritionImage} productName={product.name} />
            )}
          </div>

          {/* Right: info */}
          <div>
            <Eyebrow label={CATEGORY_LABEL[product.category]} />
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(28px, 4vw, 40px)",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
                margin: "10px 0 12px",
              }}
            >
              {product.name}
            </h1>

            <HealthLabelRow grade={product.healthGrade} label={product.healthLabel} />
            <DietLabelRow diet={product.diet ?? "non-vegan"} />

            {product.reviewCount > 0 && (
              <a
                href="#reviews"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  textDecoration: "none",
                }}
              >
                <Stars rating={product.rating} />
                <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </a>
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginTop: 18,
                flexWrap: "wrap",
              }}
            >
              {hasVariants && !activeSel ? (
                <span style={{ fontSize: 15, color: "var(--ink-soft)" }}>from ₹{lowestPrice}</span>
              ) : (
                <>
                  <span
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: 32,
                      fontWeight: 700,
                      color: "var(--ink)",
                    }}
                  >
                    ₹{displayPrice}
                  </span>
                  {displayOriginal && (
                    <>
                      <span
                        style={{
                          fontSize: 16,
                          color: "var(--ink-soft)",
                          textDecoration: "line-through",
                        }}
                      >
                        ₹{displayOriginal}
                      </span>
                      <span
                        style={{
                          background: "var(--saffron)",
                          color: "#fff",
                          fontSize: 12,
                          fontWeight: 700,
                          padding: "4px 8px",
                          borderRadius: 6,
                        }}
                      >
                        -{displayDiscount}%
                      </span>
                    </>
                  )}
                </>
              )}
            </div>

            {matchedAllergens.length > 0 && (
              <div
                style={{
                  marginTop: 12,
                  padding: "12px 14px",
                  borderRadius: 10,
                  background: "#FEF3C7",
                  border: "1px solid #F59E0B",
                  color: "#92400E",
                  display: "flex",
                  gap: 10,
                  fontSize: 13,
                  alignItems: "flex-start",
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>
                  <strong>Allergen note:</strong> Based on your taste profile, this product may
                  contain {matchedAllergens.join(", ")}.{" "}
                  <Link
                    to="/account/taste"
                    style={{ color: "#92400E", textDecoration: "underline", fontWeight: 600 }}
                  >
                    Update preferences
                  </Link>
                </span>
              </div>
            )}

            <div style={{ height: 1, background: "var(--line)", margin: "24px 0" }} />

            {/* Order type tabs (only when both modes exist) */}
            {product.orderType === "both" && (
              <div
                className="am-pdp-mode-tabs"
                style={{ display: "flex", gap: 10, marginBottom: 18 }}
              >
                {[
                  { key: "weight" as const, label: "🏪 By Weight" },
                  { key: "pieces" as const, label: "🔢 By Pieces" },
                ].map(({ key, label }) => {
                  const active = mode === key;
                  return (
                    <button
                      key={key}
                      onClick={() => setMode(key)}
                      style={{
                        padding: "10px 20px",
                        borderRadius: 999,
                        border: `1.5px solid ${active ? "var(--kumkum)" : "var(--line)"}`,
                        background: active ? "var(--kumkum)" : "transparent",
                        color: active ? "#fff" : "var(--ink)",
                        fontWeight: 600,
                        fontSize: 13.5,
                        cursor: "pointer",
                        transition: "background 0.2s ease, color 0.2s ease, border-color 0.2s ease",
                        flex: 1,
                      }}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Variant selector */}
            {hasVariants && (
              <div className={shake ? "am-shake" : undefined} style={{ marginBottom: 22 }}>
                <div
                  style={{
                    fontSize: 13,
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    fontWeight: 600,
                    color: "var(--ink-soft)",
                    marginBottom: 10,
                  }}
                >
                  {mode === "weight" ? "Choose Weight" : "Choose Quantity"}
                </div>

                {mode === "pieces" && (
                  <div
                    className="am-piece-info"
                    style={{
                      background: "#eef6ec",
                      borderRadius: "var(--r)",
                      padding: "10px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                      color: "var(--green, #2f7a2f)",
                      marginBottom: 12,
                    }}
                  >
                    <span style={{ color: "var(--green, #2f7a2f)", fontWeight: 700 }}>✓</span>
                    <span>Minimum order is 20 pieces · Ideal for return gifts & events</span>
                  </div>
                )}

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {activeVariants.map((v) => {
                    const sel = activeSel?.variantId === v.variantId;
                    const oos = !v.available;
                    return (
                      <button
                        key={v.variantId}
                        onClick={() => {
                          if (oos) return;
                          if (mode === "weight") setWeightVariantId(v.variantId);
                          else setPieceVariantId(v.variantId);
                        }}
                        disabled={oos}
                        title={oos ? "Out of stock" : undefined}
                        style={{
                          padding: "10px 16px",
                          borderRadius: 999,
                          border: sel ? "1px solid var(--kumkum)" : "1px solid var(--line)",
                          background: sel ? "var(--kumkum)" : "var(--white)",
                          color: sel ? "#fff" : "var(--ink)",
                          fontWeight: 600,
                          fontSize: 13.5,
                          cursor: oos ? "not-allowed" : "pointer",
                          opacity: oos ? 0.4 : 1,
                          transition: "all 0.2s ease",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 2,
                          minWidth: 76,
                        }}
                      >
                        <span>{v.label}</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 500,
                            color: sel ? "rgba(255,255,255,0.85)" : "var(--ink-soft)",
                            textDecoration: oos ? "line-through" : "none",
                          }}
                        >
                          ₹{v.price}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {mode === "pieces" && pieceSel && (
                  <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 8 }}>
                    Price per piece: ₹{(pieceSel.price / Math.max(1, pieceSel.pieces)).toFixed(2)}
                  </div>
                )}
              </div>
            )}

            {/* Quantity / piece confirmation */}
            <div style={{ marginBottom: 22 }}>
              {mode === "pieces" && pieceSel ? (
                <div style={{ fontSize: 14, color: "var(--ink-soft)" }}>
                  You're ordering{" "}
                  <strong style={{ color: "var(--ink)" }}>{pieceSel.pieces} pieces</strong>
                </div>
              ) : (
                <>
                  <div
                    style={{
                      fontSize: 13,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      fontWeight: 600,
                      color: "var(--ink)",
                      marginBottom: 10,
                    }}
                  >
                    Quantity
                  </div>
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      border: "1.4px solid var(--line)",
                      borderRadius: 999,
                      padding: 4,
                    }}
                  >
                    <button
                      onClick={() => {
                        setQty((q) => Math.max(1, q - 1));
                      }}
                      aria-label="Decrease"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 999,
                        border: "none",
                        background: "transparent",
                        color: "var(--kumkum)",
                        cursor: "pointer",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Minus size={16} />
                    </button>
                    <span
                      style={{
                        minWidth: 36,
                        textAlign: "center",
                        fontWeight: 700,
                        color: "var(--ink)",
                      }}
                    >
                      {qty}
                    </span>
                    <button
                      onClick={() => {
                        setQty((q) => Math.min(20, q + 1));
                        setBulkDismissed(false);
                      }}
                      aria-label="Increase"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 999,
                        border: "none",
                        background: "transparent",
                        color: "var(--kumkum)",
                        cursor: "pointer",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  {mode === "weight" && qty >= 5 && !bulkDismissed && (
                    <div
                      className="am-bulk-pop"
                      style={{
                        marginTop: 14,
                        background: "var(--rosewater, #FBEEEC)",
                        border: "1px solid var(--gold-soft)",
                        borderRadius: "var(--r)",
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "var(--ink)",
                      }}
                    >
                      <div style={{ fontWeight: 700 }}>
                        🎁 Ordering {qty}+ units? Bulk orders get up to 20% off!
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>
                        Perfect for events & return gifts · Custom packaging available
                      </div>
                      <div style={{ marginTop: 8, display: "flex", gap: 14 }}>
                        <Link
                          to="/bulk-order"
                          style={{ color: "var(--kumkum)", fontWeight: 700, fontSize: 12.5 }}
                        >
                          Learn about bulk pricing →
                        </Link>
                        <button
                          type="button"
                          onClick={() => setBulkDismissed(true)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "var(--ink-soft)",
                            fontSize: 12.5,
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          Dismiss ×
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 12, marginBottom: 22 }}>
              <button
                onClick={handleAddToCart}
                style={{
                  flex: 1,
                  padding: "14px 22px",
                  borderRadius: 999,
                  border: "none",
                  background: "var(--kumkum)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                  boxShadow: "var(--shadow-sm, 0 6px 16px -8px rgba(162,27,27,0.5))",
                }}
              >
                Add to Cart
              </button>
              <button
                onClick={() => {
                  toggleWishlist(product.id);
                  show(wished ? "Removed from wishlist" : "Saved to wishlist");
                }}
                style={{
                  flex: 1,
                  padding: "14px 22px",
                  borderRadius: 999,
                  border: `1.4px solid ${wished ? "var(--kumkum)" : "var(--line)"}`,
                  background: "var(--white)",
                  color: wished ? "var(--kumkum)" : "var(--ink)",
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <Heart size={16} fill={wished ? "currentColor" : "none"} />
                {wished ? "Saved" : "Save to Wishlist"}
              </button>
            </div>

            {/* Delivery info */}
            <div
              style={{
                display: "flex",
                gap: 16,
                flexWrap: "wrap",
                padding: "14px 0",
                borderTop: "1px solid var(--line)",
                borderBottom: "1px solid var(--line)",
              }}
            >
              {[
                { icon: <Truck size={14} />, label: "Free delivery above ₹1,000" },
                { icon: <Package size={14} />, label: "Dispatched in 24hrs" },
                { icon: <ShieldCheck size={14} />, label: "FSSAI Certified" },
              ].map((it, i) => (
                <div
                  key={i}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    color: "var(--ink-soft)",
                  }}
                >
                  <span style={{ color: "var(--kumkum)" }}>{it.icon}</span>
                  {it.label}
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div style={{ marginTop: 26 }}>
              <div style={{ display: "flex", gap: 26, borderBottom: "1px solid var(--line)" }}>
                {TABS.map((t) => {
                  const active = tab === t;
                  return (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      style={{
                        background: "none",
                        border: "none",
                        padding: "10px 0",
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: 600,
                        color: active ? "var(--kumkum)" : "var(--ink-soft)",
                        borderBottom: active ? "2px solid var(--kumkum)" : "2px solid transparent",
                        marginBottom: -1,
                      }}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
              <div
                style={{
                  fontSize: 14.5,
                  color: "var(--ink-soft)",
                  lineHeight: 1.7,
                  paddingTop: 16,
                }}
              >
                {tab === "Description" && <p>{product.description}</p>}
                {tab === "Ingredients" && <p>{product.ingredients}</p>}
                {tab === "Delivery & Returns" && (
                  <p>
                    Orders are dispatched within 24 hours of placement. Free delivery on orders
                    above ₹1,000. We pack with care; perishable sweets are non-returnable, but reach
                    out within 24 hours of delivery if anything isn't right and we'll make it good.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <ProductReviews productHandle={slug} />

        {/* Recently viewed (signed in) */}
        {recentProducts.length > 0 && (
          <div style={{ marginTop: 80 }}>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(22px, 2.8vw, 28px)",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
                marginBottom: 20,
              }}
            >
              Recently viewed
            </h2>
            <div className="am-pdp-related">
              {recentProducts.map((p) => (
                <MiniProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        )}

        {/* Related */}
        {related.length > 0 && (
          <div style={{ marginTop: 80 }}>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(26px, 3.4vw, 34px)",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
                marginBottom: 28,
              }}
            >
              You might also like
            </h2>
            <div className="am-pdp-related">
              {related.map((p) => (
                <MiniProductCard key={p.id} p={p} />
              ))}
            </div>
          </div>
        )}
      </section>

      <style>{`
        .am-crumb:hover { color: var(--kumkum) !important; }
        .am-pdp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start; }
        .am-pdp-reviews { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .am-pdp-related { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .am-prod-card:hover { transform: translateY(-4px); box-shadow: var(--shadow); border-color: var(--gold-soft); }
        .am-add-btn:hover { background: var(--kumkum) !important; color: #fff !important; }
        @keyframes am-shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)} 40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)} }
        .am-shake { animation: am-shake 0.4s ease; }
        @keyframes am-bulk-pop { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        .am-bulk-pop { animation: am-bulk-pop 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        @media (max-width: 900px) {
          .am-pdp-grid { grid-template-columns: 1fr; gap: 32px; }
          .am-pdp-reviews { grid-template-columns: 1fr; }
          .am-pdp-related { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 520px) {
          .am-pdp-related { grid-template-columns: 1fr; }
        }
        @media (max-width: 380px) {
          .am-piece-info { flex-direction: column; align-items: flex-start !important; }
        }
      `}</style>
    </Layout>
  );
}

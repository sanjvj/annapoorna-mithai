import { useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import {
  Heart,
  Leaf,
  Clock,
  Shield,
  Truck,
  ShieldCheck,
  Sparkles,
  ChefHat,
  MapPin,
  Gift,
} from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Eyebrow, Button, Diamond } from "@/components/brand";
import { useToast } from "@/components/brand/Toast";
import { useCart } from "@/context/CartContext";
import { useAddToCartAnimation } from "@/hooks/useAddToCartAnimation";
import { reviews, type Product, variantSummary } from "@/data/mockData";
import { useProducts } from "@/hooks/useProducts";
import { ProductCardImage } from "@/components/ProductCardImage";
import { HealthLabel } from "@/components/HealthLabel";
import { DietLabel } from "@/components/DietLabel";
import {
  getCardVariantChoices,
  toSelectedVariant,
  type ProductVariantChoice,
} from "@/lib/productVariants";

/* ---------- Reveal on scroll ---------- */
function Reveal({
  children,
  delay = 0,
  as: As = "div",
  style,
}: {
  children: ReactNode;
  delay?: number;
  as?: any;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true);
            obs.disconnect();
          }
        });
      },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <As
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
        ...style,
      }}
    >
      {children}
    </As>
  );
}

/* ---------- Hero heading with word-by-word stagger ---------- */
function HeroHeading() {
  const [revealed, setRevealed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 200);
    return () => clearTimeout(t);
  }, []);
  const words: { text: string; soul?: boolean }[] = [
    { text: "Sweets" },
    { text: "that" },
    { text: "carry" },
    { text: "the" },
    { text: "soul", soul: true },
    { text: "of" },
    { text: "Madurai" },
  ];
  return (
    <h1
      className={"am-h1" + (revealed ? " am-h1-revealed" : "")}
      style={{
        fontFamily: "var(--font-serif)",
        fontSize: "clamp(40px,6.4vw,76px)",
        lineHeight: 1.0,
        letterSpacing: "-0.025em",
        fontWeight: 700,
        marginTop: 18,
        color: "var(--ink)",
      }}
    >
      {words.map((w, i) => (
        <span key={i} className="am-h1-word-wrap" style={{ marginRight: "0.28em" }}>
          <span
            className={"am-h1-word" + (w.soul ? " is-soul" : "")}
            style={{
              transitionDelay: `${i * 80}ms`,
              ...(w.soul ? { color: "var(--kumkum)", fontStyle: "italic" } : {}),
            }}
          >
            {w.text}
          </span>
        </span>
      ))}
    </h1>
  );
}

const container: CSSProperties = {
  maxWidth: "var(--maxw)",
  margin: "0 auto",
  padding: "0 var(--pad)",
};
const h2Style: CSSProperties = {
  fontFamily: "var(--font-serif)",
  fontSize: "clamp(30px,4.4vw,52px)",
  fontWeight: 700,
  lineHeight: 1.08,
  letterSpacing: "-0.02em",
  marginTop: 12,
  color: "var(--ink)",
};

/* ---------- Sweet SVGs ---------- */
function LadooSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <radialGradient id="lad" cx="40%" cy="35%">
          <stop offset="0%" stopColor="#fff2c8" />
          <stop offset="100%" stopColor="#c98a2b" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="34" r="22" fill="url(#lad)" />
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <circle
            key={i}
            cx={32 + Math.cos(a) * 16}
            cy={34 + Math.sin(a) * 16}
            r="2.2"
            fill="#b06a1a"
            opacity="0.55"
          />
        );
      })}
      <circle cx="26" cy="28" r="3" fill="#fff8e1" opacity="0.6" />
    </svg>
  );
}
function BarfiSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <linearGradient id="bar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#f0c9b0" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 32 32)">
        <rect
          x="14"
          y="14"
          width="36"
          height="36"
          rx="4"
          fill="url(#bar)"
          stroke="#b87257"
          strokeWidth="1.2"
        />
        <rect
          x="20"
          y="20"
          width="24"
          height="24"
          rx="2"
          fill="none"
          stroke="#d39379"
          strokeWidth="0.8"
        />
      </g>
      <circle cx="32" cy="32" r="2.6" fill="#7A1212" />
    </svg>
  );
}
function PedaSvg({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <radialGradient id="ped" cx="50%" cy="40%">
          <stop offset="0%" stopColor="#fff8e6" />
          <stop offset="100%" stopColor="#e3c07b" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="34" rx="22" ry="18" fill="url(#ped)" />
      <ellipse
        cx="32"
        cy="32"
        rx="14"
        ry="11"
        fill="none"
        stroke="#c39b56"
        strokeWidth="0.8"
        opacity="0.6"
      />
      <circle cx="32" cy="30" r="3" fill="#7A1212" />
    </svg>
  );
}
function MurukkuSvg({ size = 64 }: { size?: number }) {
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
function GiftBoxSvg({ size = 56 }: { size?: number }) {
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
function categorySvg(cat: Product["category"]) {
  switch (cat) {
    case "sweets":
      return <LadooSvg />;
    case "savouries":
      return <MurukkuSvg />;
    case "healthy":
      return <PedaSvg />;
    case "gifts":
      return <GiftBoxSvg size={64} />;
  }
}

/* ---------- Product card ---------- */
function ProductCard({ p }: { p: Product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart();
  const { show } = useToast();
  const wished = wishlist.has(p.id);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const shineRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const { triggerAnimation } = useAddToCartAnimation();
  const [addState, setAddState] = useState<"idle" | "adding" | "added">("idle");
  const variants: ProductVariantChoice[] = useMemo(() => getCardVariantChoices(p), [p]);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    () => (variants.find((v) => v.available) ?? variants[0])?.variantId ?? null,
  );
  const selected = variants.find((v) => v.variantId === selectedVariantId) ?? null;
  const visiblePills = variants.slice(0, 3);
  const extraCount = Math.max(0, variants.length - 3);
  const price = selected?.price ?? p.price;

  function handleTilt(e: React.MouseEvent) {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(max-width: 900px)").matches) return;
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const xd = px - 0.5;
    const yd = py - 0.5;
    el.style.transform = `perspective(800px) rotateX(${-yd * 6}deg) rotateY(${xd * 6}deg)`;
    el.classList.add("is-tilting");
    if (shineRef.current) {
      shineRef.current.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,0.18), transparent 60%)`;
    }
  }
  function handleLeave() {
    const el = cardRef.current;
    if (!el) return;
    el.style.transition = "transform 0.5s ease";
    el.style.transform = "";
    el.classList.remove("is-tilting");
    setTimeout(() => {
      if (el) el.style.transition = "";
    }, 500);
  }

  function handleAdd() {
    if (addState !== "idle") return;
    if (variants.length > 0 && !selected) {
      show("Please select a size");
      return;
    }
    setAddState("adding");
    triggerAnimation(imageRef.current);
    setTimeout(() => {
      addToCart(p, 1, selected ? toSelectedVariant(selected) : undefined);
      show(`${p.name}${selected ? ` · ${selected.label}` : ""} added to cart`, { tone: "success" });
      setAddState("added");
      setTimeout(() => setAddState("idle"), 2000);
    }, 350);
  }

  return (
    <div
      ref={cardRef}
      className="am-prod-card"
      onMouseMove={handleTilt}
      onMouseLeave={handleLeave}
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
      <div ref={shineRef} className="am-prod-card-shine" />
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
            position: "relative",
            overflow: "hidden",
          }}
        >
          <ProductCardImage product={p} fallback={categorySvg(p.category)} />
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
      <div
        style={{
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 4,
          flex: 1,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div style={{ fontSize: 15.5, fontWeight: 600, color: "var(--ink)" }}>{p.name}</div>
        {variants.length <= 1 ? (
          <div style={{ fontSize: 11, color: "var(--ink-soft)" }}>{variantSummary(p)}</div>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
            {visiblePills.map((v) => {
              const sel = v.variantId === selectedVariantId;
              return (
                <button
                  key={v.variantId}
                  type="button"
                  disabled={!v.available}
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
                    cursor: v.available ? "pointer" : "not-allowed",
                    opacity: v.available ? 1 : 0.4,
                    textDecoration: v.available ? "none" : "line-through",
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
            {(selected?.originalPrice ?? p.originalPrice) && (
              <span
                style={{ fontSize: 13, color: "var(--ink-soft)", textDecoration: "line-through" }}
              >
                ₹{selected?.originalPrice ?? p.originalPrice}
              </span>
            )}
          </div>
          <button
            onClick={handleAdd}
            disabled={addState !== "idle"}
            className={
              "am-add-btn " +
              (addState === "adding" ? "is-adding" : addState === "added" ? "is-added" : "")
            }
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
              minWidth: 76,
            }}
          >
            {addState === "adding" ? "…" : addState === "added" ? "Added ✓" : "Add +"}
          </button>
        </div>
      </div>
      <style>{`
        .am-prod-card:hover { box-shadow: var(--shadow); border-color: var(--gold-soft); }
        .am-add-btn:hover:not(:disabled) { background: var(--kumkum) !important; color: #fff !important; }
        .am-prod-card button[aria-label="Toggle wishlist"]:hover { background: var(--kumkum) !important; color: #fff !important; transform: scale(1.08); }
      `}</style>
    </div>
  );
}

/* ---------- Sections ---------- */
function Hero() {
  return (
    <section style={{ ...container, paddingBlock: "clamp(44px,7vw,86px)" }}>
      <div className="am-hero-grid">
        <Reveal>
          <Eyebrow label="Pure • Handmade • Certified" />
          <HeroHeading />

          <p
            style={{
              color: "var(--ink-soft)",
              fontSize: "clamp(16px,2vw,19px)",
              maxWidth: "46ch",
              marginTop: 24,
            }}
          >
            FSSAI-certified, no added colours or preservatives. Handmade fresh every day and shipped
            across India.
          </p>
          <div style={{ display: "flex", gap: 14, marginTop: 34, flexWrap: "wrap" }}>
            <Link to="/shop">
              <Button variant="primary">Shop Now →</Button>
            </Link>
            {/* <Link to="/return-gifts"><Button variant="ghost">Return Gifts</Button></Link> */}
          </div>
          <div
            style={{
              display: "flex",
              gap: 36,
              flexWrap: "wrap",
              marginTop: 38,
              paddingTop: 26,
              borderTop: "1px solid var(--line)",
            }}
          >
            {[
              { v: "★★★★★ 4.9", l: "Customer rating" },
              { v: "2,000+", l: "Happy orders" },
              { v: "Since 2016", l: "Crafted in Madurai" },
            ].map((s) => (
              <div key={s.l}>
                <div
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 20,
                    fontWeight: 700,
                    color: "var(--ink)",
                  }}
                >
                  {s.v}
                </div>
                <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 2 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={120} style={{ display: "grid", placeItems: "center", position: "relative" }}>
          <div style={{ position: "relative", width: "100%", maxWidth: 500, aspectRatio: "1 / 1" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                border: "1px dashed rgba(201,162,39,0.5)",
                borderRadius: "50%",
                animation: "am-spin 60s linear infinite",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: "6%",
                borderRadius: "50%",
                background:
                  "radial-gradient(circle at 50% 36%, #fff7e9, var(--mawa-2) 55%, #ecdcbb)",
                boxShadow: "inset 0 8px 32px rgba(122,18,18,0.08)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: "18%",
                borderRadius: 18,
                background: "linear-gradient(150deg, #fff, #fbf1dc)",
                boxShadow: "0 12px 30px -16px rgba(122,18,18,0.25)",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gridTemplateRows: "1fr 1fr",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  background: "radial-gradient(circle, #fbe6b0, #e9c66a)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <LadooSvg />
              </div>
              <div
                style={{
                  background: "radial-gradient(circle, #fad7c9, #e8a98e)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <BarfiSvg />
              </div>
              <div
                style={{
                  background: "radial-gradient(circle, #fff6e6, #f0deb4)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <PedaSvg />
              </div>
              <div
                style={{
                  background: "radial-gradient(circle, #f6dfae, #d9b25f)",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <MurukkuSvg />
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: "-2%",
                bottom: "6%",
                background: "#fff",
                borderRadius: 14,
                boxShadow: "0 18px 40px -18px rgba(122,18,18,0.4)",
                padding: "10px 14px",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  background: "var(--kumkum)",
                  color: "#fff",
                  borderRadius: 6,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 800,
                  fontSize: 11,
                  letterSpacing: "0.04em",
                }}
              >
                FSSAI
              </div>
              <div style={{ fontSize: 12, lineHeight: 1.25 }}>
                <div style={{ fontWeight: 700, color: "var(--ink)" }}>FSSAI Certified</div>
                <div style={{ color: "var(--ink-soft)" }}>No. 12419006000XXX</div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
      <style>{`
        .am-hero-grid { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: clamp(32px,5vw,72px); align-items: center; }
        @keyframes am-spin { to { transform: rotate(360deg); } }
        @media (max-width: 860px) { .am-hero-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

function TrustBar() {
  const items = [
    { icon: <ShieldCheck size={18} />, label: "FSSAI Certified", desc: "Lic. No. 12419006000XXX" },
    {
      icon: <Sparkles size={18} />,
      label: "No Artificial Colours",
      desc: "Only natural ingredients",
    },
    { icon: <ChefHat size={18} />, label: "Handmade Daily", desc: "Fresh from our kitchen" },
    { icon: <Truck size={18} />, label: "Ships Pan India", desc: "Delivered in 2–4 days" },
  ];
  return (
    <section style={{ background: "var(--ink)", color: "var(--mawa)" }}>
      <div style={{ ...container, paddingBlock: 28 }}>
        <div className="am-trust-grid">
          {items.map((it, i) => (
            <div key={it.label} className="am-trust-item" data-last={i === items.length - 1}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 9,
                  background: "rgba(227,199,102,0.12)",
                  color: "var(--gold-soft)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                {it.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{it.label}</div>
                <div style={{ fontSize: 12, color: "rgba(251,244,230,0.6)" }}>{it.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <style>{`
        .am-trust-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
        .am-trust-item { display: flex; gap: 12px; align-items: center; padding: 10px 24px; border-right: 1px solid rgba(227,199,102,0.16); }
        .am-trust-item[data-last="true"] { border-right: none; }
        .am-trust-item:first-child { padding-left: 0; }
        @media (max-width: 860px) {
          .am-trust-grid { grid-template-columns: 1fr 1fr; }
          .am-trust-item { border-right: none; border-bottom: 1px solid rgba(227,199,102,0.16); padding: 14px 12px; }
        }
        @media (max-width: 520px) { .am-trust-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

function Categories() {
  const { products } = useProducts();
  const cats = [
    {
      key: "sweets",
      name: "Sweets",
      count: products.filter((p) => p.category === "sweets").length,
      svg: <LadooSvg size={48} />,
    },
    {
      key: "savouries",
      name: "Savouries",
      count: products.filter((p) => p.category === "savouries").length,
      svg: <MurukkuSvg size={48} />,
    },
    {
      key: "healthy",
      name: "Healthy Snacks",
      count: products.filter((p) => p.category === "healthy").length,
      svg: <PedaSvg size={48} />,
    },
    // { key: "gifts", name: "Gift Boxes", count: products.filter(p => p.category === "gifts").length, svg: <GiftBoxSvg size={48} /> },
  ];
  return (
    <section style={{ ...container, paddingBlock: "clamp(56px,8vw,96px)" }}>
      <Reveal style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 48px" }}>
        <Eyebrow label="What We Make" />
        <h2 style={{ ...h2Style, textAlign: "center" }}>Something sweet for every occasion</h2>
      </Reveal>
      <div className="am-cat-grid">
        {cats.map((c, i) => (
          <Reveal key={c.key} delay={i * 60}>
            <Link to="/shop/$category" params={{ category: c.key }} className="am-cat-tile">
              <span style={{ position: "absolute", top: 14, right: 14 }}>
                <Diamond />
              </span>
              <div
                style={{
                  width: 92,
                  height: 92,
                  borderRadius: "50%",
                  background: "radial-gradient(circle at 50% 36%, #fff, var(--mawa-2))",
                  boxShadow: "inset 0 0 0 1px var(--line)",
                  display: "grid",
                  placeItems: "center",
                  margin: "0 auto 18px",
                }}
              >
                {c.svg}
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 18,
                  fontWeight: 600,
                  color: "var(--ink)",
                }}
              >
                {c.name}
              </h3>
              <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>{c.count} products</span>
            </Link>
          </Reveal>
        ))}
      </div>
      <style>{`
        .am-cat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; max-width: 980px; margin: 0 auto; }
        .am-cat-tile {
          position: relative; display: block; text-align: center;
          background: var(--white); border: 1px solid var(--line);
          border-radius: var(--r-lg); padding: 26px 20px 22px;
          transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
        }
        .am-cat-tile:hover { transform: translateY(-6px); box-shadow: var(--shadow); border-color: var(--gold-soft); }
        @media (max-width: 860px) { .am-cat-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 480px) { .am-cat-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

function Featured() {
  const { products } = useProducts();
  return (
    <section
      style={{
        background: "var(--white)",
        borderTop: "1px solid var(--line)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div style={{ ...container, paddingBlock: "clamp(56px,8vw,96px)" }}>
        <Reveal>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 40,
            }}
          >
            <div>
              <Eyebrow label="Our Favourites" />
              <h2 style={h2Style}>Bestsellers you'll love</h2>
            </div>
            <Link
              to="/shop"
              style={{
                color: "var(--kumkum)",
                fontWeight: 600,
                fontSize: 14,
                borderBottom: "1.5px solid var(--kumkum)",
                paddingBottom: 2,
              }}
            >
              View all products →
            </Link>
          </div>
        </Reveal>
        <div className="am-prod-grid am-prod-carousel">
          {products.slice(0, 8).map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 60}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </div>
      <style>{`
        .am-prod-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
        @media (max-width: 1024px) { .am-prod-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 760px) { .am-prod-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 460px) { .am-prod-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

// GiftingBand removed — replaced by the Return Gifts page.

function WhyUs() {
  const items = [
    {
      icon: <Leaf size={20} />,
      title: "No Preservatives",
      desc: "Pure ingredients, nothing artificial — ever.",
    },
    {
      icon: <Clock size={20} />,
      title: "Made Fresh Daily",
      desc: "Hand-crafted in small batches every morning.",
    },
    {
      icon: <Shield size={20} />,
      title: "FSSAI Certified",
      desc: "Strict food-safety standards on every box.",
    },
    {
      icon: <Truck size={20} />,
      title: "Express Delivery",
      desc: "Climate-safe packaging across India.",
    },
  ];
  return (
    <section style={{ background: "var(--white)" }}>
      <div style={{ ...container, paddingBlock: "clamp(56px,8vw,96px)" }}>
        <Reveal style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 48px" }}>
          <Eyebrow label="Why Annapoorna" />
          <h2 style={{ ...h2Style, textAlign: "center" }}>Honest ingredients. Honest prices.</h2>
        </Reveal>
        <div className="am-why-grid">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 60}>
              <div className="am-why-card">
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 12,
                    background: "var(--rosewater)",
                    color: "var(--kumkum)",
                    display: "grid",
                    placeItems: "center",
                    marginBottom: 18,
                  }}
                >
                  {it.icon}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 18,
                    fontWeight: 600,
                    color: "var(--ink)",
                  }}
                >
                  {it.title}
                </h3>
                <p style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 6 }}>{it.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <style>{`
        .am-why-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
        .am-why-card {
          background: var(--white); border: 1px solid var(--line);
          border-radius: var(--r); padding: 28px 24px;
          transition: border-color 0.25s ease, transform 0.25s ease;
          height: 100%;
        }
        .am-why-card:hover { border-color: var(--gold-soft); transform: translateY(-3px); }
        @media (max-width: 860px) { .am-why-grid { grid-template-columns: 1fr 1fr; } }
        @media (max-width: 480px) { .am-why-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

function Reviews() {
  return (
    <section style={{ background: "var(--mawa-2)" }}>
      <div style={{ ...container, paddingBlock: "clamp(56px,8vw,96px)" }}>
        <Reveal style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 48px" }}>
          <Eyebrow label="Customer Love" />
          <h2 style={{ ...h2Style, textAlign: "center" }}>What Madurai is saying</h2>
        </Reveal>
        <div className="am-rev-grid">
          {reviews.slice(0, 3).map((r, i) => (
            <Reveal key={r.name} delay={i * 80}>
              <div
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r)",
                  padding: "28px 26px",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                }}
              >
                <div style={{ color: "var(--saffron)", letterSpacing: 2, fontSize: 14 }}>
                  {"★".repeat(r.rating)}
                  <span style={{ color: "var(--line)" }}>{"★".repeat(5 - r.rating)}</span>
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 17,
                    fontWeight: 600,
                    color: "var(--ink)",
                    marginTop: 12,
                  }}
                >
                  {r.title}
                </h3>
                <p style={{ fontSize: 14.5, color: "var(--ink-soft)", marginTop: 8, flex: 1 }}>
                  "{r.body}"
                </p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginTop: 20,
                    paddingTop: 18,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle at 40% 35%, var(--saffron), var(--kumkum))",
                      color: "#fff",
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 700,
                      fontFamily: "var(--font-serif)",
                    }}
                  >
                    {r.initial}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "var(--ink)" }}>
                      {r.name}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--ink-soft)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <MapPin size={11} />
                      {r.city}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
      <style>{`
        .am-rev-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        @media (max-width: 860px) { .am-rev-grid { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

function Newsletter() {
  const { show } = useToast();
  const [email, setEmail] = useState("");
  return (
    <section style={{ background: "var(--ink)", color: "var(--mawa)" }}>
      <div style={{ ...container, paddingBlock: "clamp(48px,7vw,72px)", textAlign: "center" }}>
        <Reveal style={{ maxWidth: 640, margin: "0 auto" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "var(--gold-soft)",
            }}
          >
            <Diamond /> Stay in the loop
          </span>
          <h2 style={{ ...h2Style, color: "var(--white)", textAlign: "center" }}>
            Recipes, offers &amp; sweet updates
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email) {
                show("Subscribed — welcome!");
                setEmail("");
              }
            }}
            style={{
              display: "flex",
              gap: 10,
              marginTop: 28,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              style={{
                flex: "1 1 280px",
                maxWidth: 380,
                background: "rgba(251,244,230,0.08)",
                border: "1px solid rgba(227,199,102,0.3)",
                color: "var(--mawa)",
                borderRadius: 999,
                padding: "14px 20px",
                fontSize: 14,
                fontFamily: "inherit",
                outline: "none",
              }}
            />
            <Button variant="gold" type="submit">
              Subscribe
            </Button>
          </form>
          <p style={{ fontSize: 12, color: "rgba(251,244,230,0.5)", marginTop: 14 }}>
            No spam. Unsubscribe any time.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */
export function HomePage() {
  return (
    <Layout>
      <Hero />
      <TrustBar />
      <Categories />
      <Featured />
      {/* GiftingBand removed — replaced by Return Gifts */}
      <WhyUs />
      <Reviews />
      <Newsletter />
    </Layout>
  );
}

export default HomePage;

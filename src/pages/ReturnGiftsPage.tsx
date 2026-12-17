import { useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Check, Minus, Plus, X, ChevronDown, Sparkles } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import {
  useReturnGiftPack,
  useReturnGiftProducts,
  parseReturnGiftGrams,
  type ReturnGiftPackItem,
} from "@/hooks/useReturnGiftPack";
import { getCardVariantChoices } from "@/lib/productVariants";
import { HealthLabel } from "@/components/HealthLabel";
import { DietLabel } from "@/components/DietLabel";
import type { Product } from "@/data/mockData";

const HERO_BG = `linear-gradient(135deg, var(--mawa) 0%, var(--mawa-2) 100%)`;
const TEXTURE = `repeating-linear-gradient(45deg, transparent 0 18px, rgba(201,162,39,0.05) 18px 19px)`;
const MIN_PACKS = 20;

// Pack variants are sourced exclusively from the Shopify "Return Weight" option.
function pickWeightChoices(product: Product) {
  const all = getCardVariantChoices(product);
  return all.filter((v) => v.type === "weight" && v.available);
}

// ---------- Preset packs ----------
interface PresetPackItem {
  productHandle: string;
  productName: string;
  weight: string;
}
interface PresetPack {
  id: string;
  name: string;
  tagline: string;
  accentColor: string;
  description: string;
  items: PresetPackItem[];
  totalWeight: string;
}

const PRESET_PACKS: PresetPack[] = [
  {
    id: "sweet-starter",
    name: "Sweet Starter",
    tagline: "Perfect for Weddings",
    accentColor: "var(--rosewater)",
    description: "A delightful mix of classic Annapoorna sweets — loved by all age groups.",
    items: [
      { productHandle: "kaju-katli", productName: "Kaju Katli", weight: "100g" },
      { productHandle: "besan-ladoo", productName: "Besan Ladoo", weight: "100g" },
      { productHandle: "mysore-pak", productName: "Mysore Pak", weight: "100g" },
    ],
    totalWeight: "300g",
  },
  {
    id: "classic-celebration",
    name: "Classic Celebration",
    tagline: "Weddings & Housewarming",
    accentColor: "var(--mawa-2)",
    description: "The most popular return gift combo — a balanced mix of sweet and savoury.",
    items: [
      { productHandle: "mixture", productName: "Mixture", weight: "100g" },
      { productHandle: "kaju-katli", productName: "Kaju Katli", weight: "100g" },
      { productHandle: "murukku", productName: "Murukku", weight: "50g" },
      { productHandle: "rose-milk-halwa", productName: "Rose Milk Halwa", weight: "100g" },
    ],
    totalWeight: "350g",
  },
  {
    id: "savoury-delight",
    name: "Savoury Delight",
    tagline: "Corporate & Office Events",
    accentColor: "var(--gold-soft)",
    description: "Crispy, flavourful savouries that everyone reaches for first.",
    items: [
      { productHandle: "mixture", productName: "Mixture", weight: "100g" },
      { productHandle: "ribbon-pakoda", productName: "Ribbon Pakoda", weight: "100g" },
      { productHandle: "murukku", productName: "Murukku", weight: "100g" },
      { productHandle: "peanut-chikki", productName: "Peanut Chikki", weight: "50g" },
    ],
    totalWeight: "350g",
  },
];

function resolvePresetItems(
  preset: PresetPack,
  products: Product[],
): {
  resolved: ReturnGiftPackItem[];
  missing: number;
} {
  const out: ReturnGiftPackItem[] = [];
  let missing = 0;
  for (const it of preset.items) {
    const prod = products.find((p) => p.slug === it.productHandle);
    if (!prod) {
      missing++;
      continue;
    }
    const choices = pickWeightChoices(prod);
    const choice = choices.find((c) => c.label.toLowerCase() === it.weight.toLowerCase());
    if (!choice) {
      missing++;
      continue;
    }
    out.push({
      productId: prod.productId,
      variantId: choice.variantId,
      name: prod.name,
      image: prod.image,
      weightLabel: choice.label,
      weightGrams: parseReturnGiftGrams(choice.label),
      unitPrice: choice.price,
    });
  }
  return { resolved: out, missing };
}

// ---------- Build Your Own product card ----------
interface ProductCardProps {
  product: Product;
  selectedVariantId: string | null;
  inPack: boolean;
  onSelectVariant: (variantId: string) => void;
  onAdd: (item: ReturnGiftPackItem) => void;
  onRemove: () => void;
}

function ProductCard({
  product,
  selectedVariantId,
  inPack,
  onSelectVariant,
  onAdd,
  onRemove,
}: ProductCardProps) {
  const choices = pickWeightChoices(product);
  const tilt = useRef<HTMLDivElement | null>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = tilt.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 6;
    const y = ((e.clientY - r.top) / r.height - 0.5) * -6;
    el.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg) translateY(-2px)`;
  };
  const onLeave = () => {
    if (tilt.current) tilt.current.style.transform = "";
  };

  const selected = choices.find((c) => c.variantId === selectedVariantId) ?? null;

  const handleAdd = () => {
    if (!selected) return;
    onAdd({
      productId: product.productId,
      variantId: selected.variantId,
      name: product.name,
      image: product.image,
      weightLabel: selected.label,
      weightGrams: parseReturnGiftGrams(selected.label),
      unitPrice: selected.price,
    });
  };

  return (
    <div
      ref={tilt}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r)",
        borderTop: inPack ? "3px solid var(--kumkum)" : "1px solid var(--line)",
        overflow: "hidden",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        boxShadow: inPack ? "0 14px 30px -22px rgba(122,18,18,0.45)" : "none",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: "1/1",
          background: "var(--mawa-2)",
          overflow: "hidden",
        }}
      >
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
              color: "var(--ink-soft)",
              fontSize: 12,
            }}
          >
            No image
          </div>
        )}
        {inPack && (
          <div
            style={{
              position: "absolute",
              top: 10,
              right: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "var(--green)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              boxShadow: "0 4px 10px rgba(0,0,0,0.18)",
            }}
          >
            <Check size={16} strokeWidth={3} />
          </div>
        )}
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 10,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 6,
            maxWidth: "calc(100% - 20px)",
          }}
        >
          <HealthLabel grade={product.healthGrade} label={product.healthLabel} />
          <DietLabel diet={product.diet ?? "non-vegan"} />
          {product.tag && (
            <div
              style={{
                padding: "4px 10px",
                borderRadius: 999,
                background: "rgba(255,253,248,0.55)",
                color: "var(--ink)",
                fontSize: 11,
                fontWeight: 700,
                backdropFilter: "blur(14px) saturate(160%)",
                border: "1px solid rgba(255,255,255,0.5)",
                boxShadow:
                  "0 4px 14px -6px rgba(20,12,4,0.25), inset 0 1px 0 rgba(255,255,255,0.55)",
              }}
            >
              {product.tag}
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
        <div>
          <div
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 18,
              color: "var(--ink)",
              lineHeight: 1.2,
            }}
          >
            {product.name}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--ink-soft)",
              marginTop: 4,
              overflow: "hidden",
              textOverflow: "ellipsis",
              display: "-webkit-box",
              WebkitLineClamp: 1,
              WebkitBoxOrient: "vertical",
            }}
          >
            {product.description}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", marginBottom: 6 }}>
            Select weight for your pack:
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {choices.length === 0 && (
              <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                No return-weight variants
              </span>
            )}
            {choices.map((c) => {
              const active = c.variantId === selectedVariantId;
              return (
                <button
                  key={c.variantId}
                  type="button"
                  onClick={() => onSelectVariant(c.variantId)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    border: active ? "1px solid var(--kumkum)" : "1px solid var(--line)",
                    background: active ? "var(--kumkum)" : "var(--white)",
                    color: active ? "var(--white)" : "var(--ink)",
                    fontFamily: "var(--font-sans)",
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 0.18s ease",
                  }}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ marginTop: "auto" }}>
          {inPack ? (
            <button
              type="button"
              onClick={onRemove}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                background: "var(--mawa)",
                color: "var(--green)",
                border: "1px solid var(--green)",
                fontFamily: "var(--font-serif)",
                fontSize: 14,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Check size={14} strokeWidth={3} /> Added · Remove
              <X size={14} />
            </button>
          ) : (
            <button
              type="button"
              disabled={!selected}
              onClick={handleAdd}
              title={!selected ? "Select a weight first" : ""}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                background: selected ? "var(--kumkum)" : "var(--mawa-2)",
                color: selected ? "var(--white)" : "var(--ink-soft)",
                border: "none",
                fontFamily: "var(--font-serif)",
                fontSize: 15,
                cursor: selected ? "pointer" : "not-allowed",
                transition: "background 0.2s ease",
              }}
            >
              + Add to Pack
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- Preset pack card (full-width, integrated qty + CTA) ----------
function PresetCard({
  preset,
  products,
  onAddToBulkOrder,
}: {
  preset: PresetPack;
  products: Product[];
  onAddToBulkOrder: (items: ReturnGiftPackItem[], qty: number) => void;
}) {
  const [qty, setQty] = useState<number>(MIN_PACKS);
  const [shake, setShake] = useState(false);

  const { resolved, missing } = useMemo(
    () => resolvePresetItems(preset, products),
    [preset, products],
  );
  const ready = resolved.length > 0;

  const dec = () => {
    if (qty <= MIN_PACKS) {
      setShake(true);
      setTimeout(() => setShake(false), 350);
      return;
    }
    setQty(qty - 1);
  };
  const inc = () => setQty(qty + 1);

  const handleAdd = () => {
    if (!ready) return;
    onAddToBulkOrder(resolved, qty);
  };

  return (
    <article
      className="am-rg-presetcard"
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        overflow: "hidden",
        boxShadow: "0 22px 44px -28px rgba(122,18,18,0.35)",
        display: "grid",
        gridTemplateColumns: "1.1fr 1fr",
        minHeight: 360,
      }}
    >
      {/* Left visual side */}
      <div
        style={{
          background: `linear-gradient(160deg, ${preset.accentColor} 0%, var(--mawa-2) 100%)`,
          padding: "28px 28px 24px",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: TEXTURE,
            pointerEvents: "none",
            opacity: 0.7,
          }}
        />
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 12px",
              borderRadius: 999,
              background: "var(--white)",
              color: "var(--kumkum)",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            <Sparkles size={12} /> Curated
          </span>
          <span
            style={{
              fontSize: 11,
              color: "var(--ink-soft)",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            {preset.tagline}
          </span>
        </div>

        <h3
          style={{
            position: "relative",
            fontFamily: "var(--font-serif)",
            fontSize: 32,
            lineHeight: 1.05,
            color: "var(--ink)",
            margin: 0,
            letterSpacing: "-0.01em",
          }}
        >
          {preset.name}
        </h3>

        <p
          style={{
            position: "relative",
            margin: 0,
            fontSize: 14,
            color: "var(--ink-soft)",
            lineHeight: 1.55,
            maxWidth: 380,
          }}
        >
          {preset.description}
        </p>

        {/* product image row */}
        <div
          style={{
            position: "relative",
            display: "flex",
            gap: 10,
            marginTop: "auto",
            flexWrap: "wrap",
          }}
        >
          {resolved.length > 0 ? (
            resolved.slice(0, 4).map((it) => (
              <div
                key={it.variantId}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 12,
                  overflow: "hidden",
                  background: "var(--white)",
                  border: "1px solid var(--gold-soft)",
                  boxShadow: "0 6px 14px -10px rgba(0,0,0,0.4)",
                }}
              >
                {it.image ? (
                  <img
                    src={it.image}
                    alt={it.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <div style={{ width: "100%", height: "100%", background: "var(--mawa-2)" }} />
                )}
              </div>
            ))
          ) : (
            <div style={{ fontSize: 12, color: "var(--ink-soft)", fontStyle: "italic" }}>
              Loading pack contents…
            </div>
          )}
        </div>
      </div>

      {/* Right content side */}
      <div style={{ padding: "28px 28px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <div
            style={{
              fontSize: 11,
              color: "var(--gold)",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            What's inside · ~{preset.totalWeight} per pack
          </div>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {preset.items.map((it, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 14,
                  color: "var(--ink)",
                }}
              >
                <span
                  style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--kumkum)" }}
                />
                <span style={{ flex: 1 }}>{it.productName}</span>
                <span
                  style={{ fontSize: 12, color: "var(--ink-soft)", fontFamily: "var(--font-sans)" }}
                >
                  {it.weight}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {missing > 0 && ready && (
          <div
            style={{
              fontSize: 12,
              color: "var(--kumkum)",
              background: "var(--rosewater)",
              padding: "8px 12px",
              borderRadius: 8,
            }}
          >
            {missing} item(s) will be confirmed with you on the next step.
          </div>
        )}

        <div style={{ height: 1, background: "var(--line)" }} />

        {/* Qty + CTA */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: "auto" }}>
          <label style={{ fontSize: 13, color: "var(--ink-soft)" }}>
            How many gift packs?{" "}
            <span style={{ color: "var(--ink)", fontWeight: 600 }}>(min {MIN_PACKS})</span>
          </label>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div
              className={shake ? "am-shake" : ""}
              style={{
                display: "inline-flex",
                alignItems: "center",
                border: "1px solid var(--line)",
                borderRadius: 999,
                overflow: "hidden",
                background: "var(--white)",
              }}
            >
              <button
                type="button"
                onClick={dec}
                aria-label="Decrease"
                style={{
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
              >
                <Minus size={14} />
              </button>
              <input
                type="number"
                min={MIN_PACKS}
                value={qty}
                onChange={(e) =>
                  setQty(Math.max(MIN_PACKS, parseInt(e.target.value, 10) || MIN_PACKS))
                }
                style={{
                  width: 64,
                  textAlign: "center",
                  border: "none",
                  background: "transparent",
                  fontFamily: "var(--font-serif)",
                  fontSize: 16,
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={inc}
                aria-label="Increase"
                style={{
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
              >
                <Plus size={14} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={!ready}
              className="am-magnetic"
              style={{
                flex: 1,
                minWidth: 220,
                padding: "14px 18px",
                borderRadius: 12,
                background: ready ? "var(--kumkum)" : "var(--mawa-2)",
                color: ready ? "var(--white)" : "var(--ink-soft)",
                border: "none",
                fontFamily: "var(--font-serif)",
                fontSize: 16,
                cursor: ready ? "pointer" : "not-allowed",
                transition: "background 0.2s ease",
              }}
            >
              Add to Bulk Order →
            </button>
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-soft)", fontStyle: "italic" }}>
            Final price confirmed at checkout based on weight × quantity.
          </div>
        </div>
      </div>
    </article>
  );
}

// ---------- Pack summary (Build Your Own only) ----------
function PackSummary({
  items,
  quantity,
  setQuantity,
  remove,
  onSubmit,
  totalGrams,
  minPacks,
}: {
  items: ReturnGiftPackItem[];
  quantity: number;
  setQuantity: (n: number) => void;
  remove: (productId: string) => void;
  onSubmit: () => void;
  totalGrams: number;
  minPacks: number;
}) {
  const [shake, setShake] = useState(false);

  const dec = () => {
    if (quantity <= minPacks) {
      setShake(true);
      setTimeout(() => setShake(false), 350);
      return;
    }
    setQuantity(quantity - 1);
  };
  const inc = () => setQuantity(quantity + 1);
  const canSubmit = items.length > 0 && quantity >= minPacks;

  return (
    <aside
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 24,
        boxShadow: "0 22px 44px -24px rgba(122,18,18,0.4)",
      }}
    >
      <h3 style={{ fontFamily: "var(--font-serif)", fontSize: 22, color: "var(--ink)", margin: 0 }}>
        Your Pack
      </h3>
      <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "4px 0 18px" }}>
        Each guest receives one of these
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.length === 0 ? (
          <div
            style={{
              border: "1px dashed var(--line)",
              borderRadius: "var(--r)",
              padding: "28px 18px",
              textAlign: "center",
              color: "var(--ink-soft)",
              fontSize: 13,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                border: "2px dashed var(--gold-soft)",
                borderRadius: 10,
                margin: "0 auto 10px",
              }}
            />
            Add items from the left to build your pack
          </div>
        ) : (
          items.map((it) => (
            <div
              key={it.productId}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "8px 4px",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "var(--mawa-2)",
                  flexShrink: 0,
                }}
              >
                {it.image && (
                  <img
                    src={it.image}
                    alt=""
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 14,
                    color: "var(--ink)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {it.name}
                </div>
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{it.weightLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => remove(it.productId)}
                aria-label="Remove"
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--ink-soft)",
                }}
              >
                <X size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      {items.length > 0 && (
        <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 12 }}>
          Total pack weight: ~{Math.round(totalGrams)}g
        </div>
      )}

      <div style={{ height: 1, background: "var(--line)", margin: "20px 0" }} />

      <label style={{ display: "block", fontSize: 15, color: "var(--ink)", marginBottom: 8 }}>
        How many gift packs do you need?
      </label>
      <div
        className={shake ? "am-shake" : ""}
        style={{
          display: "inline-flex",
          alignItems: "center",
          border: "1px solid var(--line)",
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <button
          type="button"
          onClick={dec}
          aria-label="Decrease"
          style={{
            padding: "10px 14px",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--ink)",
          }}
        >
          <Minus size={14} />
        </button>
        <input
          type="number"
          min={minPacks}
          value={quantity}
          onChange={(e) =>
            setQuantity(Math.max(minPacks, parseInt(e.target.value, 10) || minPacks))
          }
          style={{
            width: 64,
            textAlign: "center",
            border: "none",
            background: "transparent",
            fontFamily: "var(--font-serif)",
            fontSize: 16,
            outline: "none",
          }}
        />
        <button
          type="button"
          onClick={inc}
          aria-label="Increase"
          style={{
            padding: "10px 14px",
            background: "transparent",
            border: "none",
            cursor: "pointer",
            color: "var(--ink)",
          }}
        >
          <Plus size={14} />
        </button>
      </div>
      {quantity <= minPacks && (
        <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 6, fontStyle: "italic" }}>
          Minimum order is {minPacks} packs
        </div>
      )}
      <div style={{ fontSize: 12, color: "var(--ink-soft)", marginTop: 8, fontStyle: "italic" }}>
        Price is calculated at checkout based on total weight × quantity
      </div>

      <div
        style={{
          marginTop: 16,
          fontSize: 13,
          color: "var(--ink-soft)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Items in pack:</span>
          <span style={{ color: "var(--ink)" }}>{items.length}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Packs ordered:</span>
          <span style={{ color: "var(--ink)" }}>{quantity}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span>Est. total weight:</span>
          <span style={{ color: "var(--ink)" }}>~{Math.round(totalGrams * quantity)}g</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit}
        className="am-magnetic"
        style={{
          width: "100%",
          marginTop: 18,
          padding: "14px 16px",
          borderRadius: 12,
          background: canSubmit ? "var(--kumkum)" : "var(--mawa-2)",
          color: canSubmit ? "var(--white)" : "var(--ink-soft)",
          border: "none",
          fontFamily: "var(--font-serif)",
          fontSize: 18,
          cursor: canSubmit ? "pointer" : "not-allowed",
          transition: "all 0.2s ease",
        }}
      >
        Request This Pack →
      </button>

      <style>{`
        .am-shake { animation: amShake 0.32s ease both; }
        @keyframes amShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
      `}</style>
    </aside>
  );
}

function Faq() {
  const items = [
    {
      q: "Can I mix sweets and savouries in one pack?",
      a: "Absolutely! That's the whole idea — build a pack with your favourite combination of sweets, savouries, and namkeen.",
    },
    {
      q: "What is the minimum order quantity?",
      a: "We require a minimum of 20 identical packs per order. Each pack contains the same assortment you've built here.",
    },
    {
      q: "Can I get custom packaging or a personalised note?",
      a: "Yes! Mention your packaging preferences and any personalised note text in the special instructions on the next step.",
    },
    {
      q: "How far in advance should I order?",
      a: "We recommend placing your order at least 5–7 days before your event to ensure timely preparation and delivery.",
    },
  ];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section style={{ maxWidth: 760, margin: "40px auto 0", padding: "0 var(--pad)" }}>
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 28,
          color: "var(--ink)",
          textAlign: "center",
          marginBottom: 18,
        }}
      >
        Frequently Asked
      </h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((it, i) => (
          <div
            key={i}
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r)",
            }}
          >
            <button
              onClick={() => setOpen(open === i ? null : i)}
              style={{
                width: "100%",
                padding: "14px 18px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontFamily: "var(--font-serif)",
                fontSize: 16,
                color: "var(--ink)",
                textAlign: "left",
              }}
            >
              {it.q}
              <ChevronDown
                size={18}
                style={{
                  transform: open === i ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                }}
              />
            </button>
            {open === i && (
              <div
                style={{
                  padding: "0 18px 16px",
                  color: "var(--ink-soft)",
                  fontSize: 14,
                  lineHeight: 1.6,
                }}
              >
                {it.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Mode switcher ----------
function ModeSwitcher({
  mode,
  onChange,
}: {
  mode: "preset" | "custom";
  onChange: (m: "preset" | "custom") => void;
}) {
  const pill = (active: boolean): React.CSSProperties => ({
    padding: "12px 28px",
    borderRadius: 50,
    border: "none",
    cursor: "pointer",
    fontFamily: active ? "var(--font-serif)" : "var(--font-sans)",
    fontSize: 15,
    background: active ? "var(--kumkum)" : "transparent",
    color: active ? "var(--white)" : "var(--ink-soft)",
    transition: "background 0.2s ease, color 0.2s ease",
    flex: 1,
    whiteSpace: "nowrap",
  });
  return (
    <div style={{ display: "flex", justifyContent: "center", marginBottom: 28 }}>
      <div
        className="am-rg-switcher"
        style={{
          display: "inline-flex",
          gap: 6,
          padding: 6,
          background: "var(--mawa-2)",
          borderRadius: 50,
        }}
      >
        <button type="button" onClick={() => onChange("preset")} style={pill(mode === "preset")}>
          🎁 Preset Packs
        </button>
        <button type="button" onClick={() => onChange("custom")} style={pill(mode === "custom")}>
          ✏️ Build Your Own
        </button>
      </div>
    </div>
  );
}

export default function ReturnGiftsPage() {
  const navigate = useNavigate();
  const { products, isLoading } = useReturnGiftProducts();
  const pack = useReturnGiftPack();

  const [mode, setMode] = useState<"preset" | "custom">("preset");
  const [variantPick, setVariantPick] = useState<Record<string, string>>({});
  const [sheetOpen, setSheetOpen] = useState(false);

  const eligibleProducts = useMemo(
    () => products.filter((p) => pickWeightChoices(p).length > 0),
    [products],
  );

  const handleSelectVariant = (productId: string, variantId: string) => {
    setVariantPick((prev) => ({ ...prev, [productId]: variantId }));
  };

  const goToBulkOrder = (items: ReturnGiftPackItem[], quantity: number, presetId?: string) => {
    navigate({
      to: "/bulk-order",
      state: {
        returnGiftPack: {
          items,
          quantity,
          isReturnGift: true,
          presetId: presetId ?? null,
        },
      } as never,
    });
  };

  const submitCustom = () => {
    if (pack.items.length === 0 || pack.quantity < pack.MIN_PACKS) return;
    goToBulkOrder(pack.items, pack.quantity);
  };

  return (
    <Layout>
      {/* Hero */}
      <section style={{ background: HERO_BG, position: "relative", overflow: "hidden" }}>
        <div
          style={{ position: "absolute", inset: 0, background: TEXTURE, pointerEvents: "none" }}
        />
        <div
          style={{
            position: "relative",
            maxWidth: "var(--maxw)",
            margin: "0 auto",
            padding: "clamp(48px,8vw,96px) var(--pad)",
            display: "grid",
            gridTemplateColumns: "1.5fr 1fr",
            gap: 32,
            alignItems: "center",
          }}
          className="am-rg-hero"
        >
          <div>
            <div
              style={{
                color: "var(--gold)",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                fontFamily: "var(--font-sans)",
              }}
            >
              For Weddings & Functions
            </div>
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(34px,5.4vw,56px)",
                color: "var(--ink)",
                lineHeight: 1.05,
                fontWeight: 600,
                margin: "14px 0 16px",
                letterSpacing: "-0.02em",
              }}
            >
              Build Your{" "}
              <em style={{ color: "var(--kumkum)", fontStyle: "italic" }}>Return Gift</em> Pack
            </h1>
            <p style={{ fontSize: 16, color: "var(--ink-soft)", lineHeight: 1.6, maxWidth: 560 }}>
              Choose a curated preset or build your own pack of Annapoorna sweets and savouries.
              We'll pack them beautifully for your guests — minimum 20 packs per order.
            </p>
            <div
              style={{
                display: "flex",
                gap: 18,
                flexWrap: "wrap",
                marginTop: 22,
                fontSize: 13.5,
                color: "var(--ink)",
              }}
            >
              <span>🎁 Custom Assortment</span>
              <span>📦 Beautifully Packed</span>
              <span>🏷️ Min. 20 Packs</span>
            </div>
          </div>
          <div className="am-rg-hero-art" style={{ display: "flex", justifyContent: "center" }}>
            <div
              style={{
                position: "relative",
                width: 240,
                height: 200,
                background: "var(--rosewater)",
                borderRadius: 18,
                boxShadow: "0 22px 44px -24px rgba(122,18,18,0.4)",
                border: "1px solid var(--gold-soft)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -10,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 80,
                  height: 24,
                  background: "var(--gold)",
                  borderRadius: 4,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 16,
                  background: "var(--gold)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  transform: "translateY(-50%)",
                  height: 16,
                  background: "var(--gold)",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ background: "var(--mawa-2)", padding: "32px var(--pad)" }}>
        <div
          className="am-rg-steps"
          style={{
            maxWidth: "var(--maxw)",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr auto 1fr",
            alignItems: "center",
            gap: 12,
          }}
        >
          {[
            ["1", "Choose Items", "Pick a preset or build your own assortment"],
            ["2", "Set Quantity", "Tell us how many guest packs you need"],
            ["3", "Place Bulk Order", "We pack and deliver 20+ identical gift boxes"],
          ].flatMap(([n, t, d], i) => {
            const arr: React.ReactNode[] = [
              <div key={`s${i}`} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: "var(--kumkum)",
                    color: "#fff",
                    display: "grid",
                    placeItems: "center",
                    fontFamily: "var(--font-serif)",
                    fontWeight: 700,
                  }}
                >
                  {n}
                </div>
                <div>
                  <div
                    style={{ fontFamily: "var(--font-serif)", fontSize: 16, color: "var(--ink)" }}
                  >
                    {t}
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{d}</div>
                </div>
              </div>,
            ];
            if (i < 2)
              arr.push(
                <div key={`a${i}`} style={{ color: "var(--gold-soft)", fontSize: 22 }}>
                  →
                </div>,
              );
            return arr;
          })}
        </div>
      </section>

      {/* Builder */}
      <section style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: "48px var(--pad)" }}>
        <ModeSwitcher mode={mode} onChange={setMode} />

        <div key={mode} style={{ animation: "amRgFade 0.3s ease both" }}>
          {mode === "preset" ? (
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  marginBottom: 18,
                  flexWrap: "wrap",
                  gap: 8,
                }}
              >
                <h2
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 26,
                    color: "var(--ink)",
                    margin: 0,
                  }}
                >
                  Choose a Preset Pack
                </h2>
                <span style={{ fontSize: 12, color: "var(--ink-soft)" }}>
                  Hand-curated · ready in one click
                </span>
              </div>

              {isLoading && (
                <div style={{ padding: 32, textAlign: "center", color: "var(--ink-soft)" }}>
                  Loading products…
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                {PRESET_PACKS.map((p) => (
                  <PresetCard
                    key={p.id}
                    preset={p}
                    products={products}
                    onAddToBulkOrder={(items, qty) => goToBulkOrder(items, qty, p.id)}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div
              className="am-rg-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "1.5fr 1fr",
                gap: 32,
                alignItems: "flex-start",
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    marginBottom: 18,
                  }}
                >
                  <h2
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: 26,
                      color: "var(--ink)",
                      margin: 0,
                    }}
                  >
                    Select Items for Your Pack
                  </h2>
                  <span
                    style={{
                      fontSize: 12,
                      color: "var(--ink-soft)",
                      padding: "4px 10px",
                      borderRadius: 999,
                      background: "var(--mawa-2)",
                    }}
                  >
                    {pack.items.length} of {eligibleProducts.length} selected
                  </span>
                </div>

                {isLoading && (
                  <div style={{ padding: 32, textAlign: "center", color: "var(--ink-soft)" }}>
                    Loading products…
                  </div>
                )}
                {!isLoading && eligibleProducts.length === 0 && (
                  <div
                    style={{
                      padding: 32,
                      textAlign: "center",
                      color: "var(--ink-soft)",
                      background: "var(--white)",
                      border: "1px dashed var(--line)",
                      borderRadius: "var(--r)",
                    }}
                  >
                    No return gift products available yet. In Shopify Admin, tag products with{" "}
                    <code>return-gift</code> and add a variant option named{" "}
                    <code>Return Weight</code>.
                  </div>
                )}

                <div
                  className="am-rg-products"
                  style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
                >
                  {eligibleProducts.map((p) => (
                    <ProductCard
                      key={p.productId}
                      product={p}
                      inPack={pack.has(p.productId)}
                      selectedVariantId={
                        pack.getSelectedVariant(p.productId) ?? variantPick[p.productId] ?? null
                      }
                      onSelectVariant={(vId) => handleSelectVariant(p.productId, vId)}
                      onAdd={pack.add}
                      onRemove={() => pack.remove(p.productId)}
                    />
                  ))}
                </div>
              </div>

              <div className="am-rg-sticky" style={{ position: "sticky", top: 90 }}>
                <PackSummary
                  items={pack.items}
                  quantity={pack.quantity}
                  setQuantity={pack.setQuantity}
                  remove={pack.remove}
                  onSubmit={submitCustom}
                  totalGrams={pack.totalGrams}
                  minPacks={pack.MIN_PACKS}
                />
              </div>

              {/* Mobile inline pack summary — always visible on small screens */}
              <div
                className="am-rg-inline-summary"
                style={{ display: "none", gridColumn: "1 / -1" }}
              >
                <PackSummary
                  items={pack.items}
                  quantity={pack.quantity}
                  setQuantity={pack.setQuantity}
                  remove={pack.remove}
                  onSubmit={submitCustom}
                  totalGrams={pack.totalGrams}
                  minPacks={pack.MIN_PACKS}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      <Faq />

      <div style={{ height: 40 }} />

      {/* Mobile sticky bar — only in custom mode */}
      {mode === "custom" && (
        <div
          className="am-rg-mobilebar"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            background: "var(--kumkum)",
            color: "var(--white)",
            padding: "12px 16px",
            display: "none",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            zIndex: 50,
            boxShadow: "0 -8px 24px rgba(0,0,0,0.15)",
          }}
        >
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 14 }}>
            Your Pack: {pack.items.length} items · {pack.quantity} packs
          </div>
          <button
            onClick={() => setSheetOpen(true)}
            style={{
              background: "var(--white)",
              color: "var(--kumkum)",
              border: "none",
              borderRadius: 999,
              padding: "8px 16px",
              fontFamily: "var(--font-serif)",
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            View Pack →
          </button>
        </div>
      )}

      {/* Mobile bottom sheet (custom mode) */}
      {sheetOpen && mode === "custom" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            display: "flex",
            alignItems: "flex-end",
          }}
        >
          <div
            onClick={() => setSheetOpen(false)}
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }}
          />
          <div
            style={{
              position: "relative",
              width: "100%",
              maxHeight: "90vh",
              overflow: "auto",
              background: "var(--mawa)",
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: 16,
            }}
          >
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                onClick={() => setSheetOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
              >
                <X />
              </button>
            </div>
            <PackSummary
              items={pack.items}
              quantity={pack.quantity}
              setQuantity={pack.setQuantity}
              remove={pack.remove}
              onSubmit={() => {
                setSheetOpen(false);
                submitCustom();
              }}
              totalGrams={pack.totalGrams}
              minPacks={pack.MIN_PACKS}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes amRgFade {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 900px) {
          .am-rg-hero { grid-template-columns: 1fr !important; }
          .am-rg-grid { grid-template-columns: 1fr !important; }
          .am-rg-products { grid-template-columns: 1fr 1fr !important; gap: 12px !important; }
          .am-rg-sticky { position: static !important; display: none !important; }
          .am-rg-inline-summary { display: block !important; margin-top: 8px; }
          .am-rg-mobilebar { display: flex !important; }
          .am-rg-switcher { width: 100%; }
          .am-rg-presetcard { grid-template-columns: 1fr !important; min-height: 0 !important; }
          .am-rg-presetcard > div { padding: 20px !important; }
          .am-rg-presetcard h3 { font-size: 24px !important; }
          .am-rg-steps {
            grid-template-columns: none !important;
            grid-auto-flow: column;
            grid-auto-columns: 80%;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            padding-bottom: 8px;
          }
          .am-rg-steps > * { scroll-snap-align: start; }
        }
        @media (max-width: 520px) {
          .am-rg-products { grid-template-columns: 1fr !important; }
          .am-rg-switcher button { padding: 10px 14px !important; font-size: 13px !important; }
        }
      `}</style>
    </Layout>
  );
}

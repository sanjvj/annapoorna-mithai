import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import type { Product } from "@/data/mockData";

interface Props {
  product: Product;
  /** Illustration shown when the product has no real images (mock fallback). */
  fallback: ReactNode;
  /** Optional external ref attached to the main image area (used for add-to-cart fly animation). */
  mainImageRef?: RefObject<HTMLDivElement | null>;
}

const AUTO_MS = 3000;
const RESUME_MS = 6000;

/**
 * Three gradient variations used as mock "slides" when there are no Shopify
 * images yet — keeps the slideshow behaviour visible during development.
 */
const MOCK_GRADIENTS = [
  "radial-gradient(circle at 50% 42%, var(--mawa), var(--mawa-2) 70%, #ecdcbb)",
  "radial-gradient(circle at 30% 30%, #f7e7c4, #e8c891 70%, #d4ad6e)",
  "radial-gradient(circle at 70% 60%, #fff2d8, #f0d29c 70%, #d9b067)",
];

export function ProductGallery({ product, fallback, mainImageRef }: Props) {
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [{ url: product.image, altText: product.name }]
        : [];

  const hasImages = gallery.length > 0;
  const slideCount = hasImages ? gallery.length : MOCK_GRADIENTS.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (slideCount <= 1) return;
    if (hovering || paused) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % slideCount);
    }, AUTO_MS);
    return () => clearInterval(id);
  }, [hovering, paused, slideCount]);

  useEffect(
    () => () => {
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    },
    [],
  );

  function handleThumbClick(i: number) {
    setIndex(i);
    setPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), RESUME_MS);
  }

  return (
    <div>
      <div
        ref={mainImageRef}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
        style={{
          aspectRatio: "1 / 1",
          borderRadius: "var(--r-lg)",
          border: "1px solid var(--line)",
          background: hasImages
            ? "radial-gradient(circle at 50% 42%, var(--mawa), var(--mawa-2) 70%, #ecdcbb)"
            : MOCK_GRADIENTS[index],
          display: "grid",
          placeItems: "center",
          position: "relative",
          overflow: "hidden",
          transition: hasImages ? undefined : "background 0.4s ease",
        }}
      >
        {hasImages ? (
          gallery.map((img, i) => (
            <img
              key={img.url}
              src={img.url}
              alt={img.altText || product.name}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: i === index ? 1 : 0,
                transition: "opacity 0.4s ease",
              }}
            />
          ))
        ) : (
          <div
            style={{
              filter: "drop-shadow(0 18px 24px rgba(122,18,18,0.18))",
              transform: "scale(2.4)",
            }}
          >
            {fallback}
          </div>
        )}

        {product.tag && (
          <span
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              background: "var(--saffron)",
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
              padding: "6px 10px",
              borderRadius: 7,
              letterSpacing: "0.04em",
              zIndex: 1,
            }}
          >
            {product.tag}
          </span>
        )}
      </div>

      {slideCount > 1 && hasImages && (
        <>
          <div
            style={{
              display: "flex",
              gap: 12,
              marginTop: 16,
              overflowX: "auto",
              paddingBottom: 4,
              scrollbarWidth: "thin",
            }}
          >
            {gallery.map((img, i) => {
              const active = i === index;
              return (
                <button
                  key={img.url}
                  type="button"
                  onClick={() => handleThumbClick(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={active}
                  style={{
                    flexShrink: 0,
                    width: 72,
                    height: 72,
                    borderRadius: 10,
                    border: active ? "2px solid var(--kumkum)" : "1px solid var(--line)",
                    padding: 0,
                    cursor: "pointer",
                    background: "var(--white)",
                    overflow: "hidden",
                    opacity: active ? 1 : 0.7,
                    transform: active ? "scale(1.05)" : "scale(1)",
                    transition: "transform 0.2s ease, opacity 0.2s ease, border-color 0.2s ease",
                  }}
                >
                  <img
                    src={img.url}
                    alt={img.altText || `${product.name} thumbnail ${i + 1}`}
                    loading="lazy"
                    decoding="async"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 10 }}>
            {gallery.map((_, i) => (
              <span
                key={i}
                aria-hidden
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: i === index ? "var(--kumkum)" : "var(--line)",
                  transition: "background 0.2s ease",
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

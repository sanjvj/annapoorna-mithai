import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Product } from "@/data/mockData";

interface Props {
  product: Product;
  /** Fallback content (SVG illustration) shown when no image URL is present. */
  fallback: ReactNode;
}

/**
 * Product card image that auto-cycles through gallery images every 3 seconds.
 * Works on all devices — no hover required.
 */
export function ProductCardImage({ product, fallback }: Props) {
  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [{ url: product.image, altText: product.name }]
        : [];
  const [index, setIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (gallery.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % gallery.length);
    }, 3000);
    return () => clearInterval(id);
  }, [gallery.length]);

  if (gallery.length === 0) return <>{fallback}</>;

  return (
    <div ref={wrapperRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {gallery.map((img, i) => (
        <img
          key={img.url}
          src={img.url}
          alt={img.altText || product.name}
          loading="lazy"
          decoding="async"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: i === index ? 1 : 0,
            transition: "opacity 0.3s ease",
          }}
        />
      ))}
      {gallery.length > 1 && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            bottom: 10,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 5,
            pointerEvents: "none",
            zIndex: 1,
          }}
        >
          {gallery.map((_, i) => (
            <span
              key={i}
              style={{
                display: "block",
                height: 3,
                width: i === index ? 8 : 3,
                borderRadius: 999,
                background: i === index ? "rgba(255,255,255,1)" : "rgba(255,255,255,0.6)",
                transition: "width 0.25s ease, background 0.25s ease",
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

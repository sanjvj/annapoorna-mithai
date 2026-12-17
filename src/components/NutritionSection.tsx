import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface Props {
  image: { url: string; altText: string | null };
  productName: string;
}

function TableIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
      <line x1="2" y1="6" x2="14" y2="6" />
      <line x1="2" y1="9.5" x2="14" y2="9.5" />
      <line x1="7" y1="6" x2="7" y2="13.5" />
    </svg>
  );
}

export function NutritionSection({ image, productName }: Props) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <div style={{ marginTop: 24 }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="am-nutrition-toggle"
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 12px",
          borderRadius: "var(--r)",
          border: "1px solid var(--line)",
          background: "var(--white)",
          color: "var(--ink)",
          cursor: "pointer",
          textAlign: "left",
          transition: "background 0.2s ease",
        }}
      >
        <span style={{ color: "var(--kumkum)", display: "inline-flex" }}>
          <TableIcon size={16} />
        </span>
        <span
          style={{
            flex: 1,
            fontSize: 13,
            color: "var(--ink-soft)",
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            fontWeight: 600,
          }}
        >
          Nutrition Information
        </span>
        <ChevronDown
          size={16}
          style={{
            color: "var(--ink-soft)",
            transition: "transform 0.25s ease",
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateRows: open ? "1fr" : "0fr",
          transition: "grid-template-rows 0.35s ease",
        }}
      >
        <div style={{ overflow: "hidden" }}>
          <div style={{ paddingTop: 14 }}>
            <img
              src={image.url}
              alt={image.altText || `${productName} nutrition information`}
              loading="lazy"
              decoding="async"
              onError={() => setFailed(true)}
              style={{
                width: "100%",
                height: "auto",
                borderRadius: "var(--r)",
                border: "1px solid var(--line)",
                display: "block",
              }}
            />

            <p
              style={{ marginTop: 8, fontSize: 11, color: "var(--ink-soft)", fontStyle: "italic" }}
            >
              Nutritional values are approximate and may vary by batch.
            </p>
          </div>
        </div>
      </div>

      <style>{`.am-nutrition-toggle:hover { background: var(--mawa-2) !important; }`}</style>
    </div>
  );
}

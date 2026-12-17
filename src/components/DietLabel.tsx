import type { CSSProperties } from "react";

export type Diet = "vegan" | "non-vegan";

const PRESET: Record<
  Diet,
  {
    label: string;
    mark: string;
    markBg: string;
    markBorder: string;
    bg: string;
    fg: string;
    border: string;
    tooltip: string;
  }
> = {
  vegan: {
    label: "Vegan",
    mark: "#0f5a31",
    markBg: "rgba(255,255,255,0.7)",
    markBorder: "#1f8a4c",
    bg: "rgba(193,234,206,0.55)",
    fg: "#0b4a27",
    border: "rgba(31,138,76,0.35)",
    tooltip: "Vegan — contains no dairy, ghee, honey or animal-derived ingredients.",
  },
  "non-vegan": {
    label: "Non-Vegan",
    mark: "#a51d1d",
    markBg: "rgba(255,255,255,0.7)",
    markBorder: "#a51d1d",
    bg: "rgba(250,200,200,0.55)",
    fg: "#6a0f0f",
    border: "rgba(165,29,29,0.38)",
    tooltip: "Non-Vegan — contains dairy, ghee, honey or other animal-derived ingredients.",
  },
};

/** FSSAI-style square mark: outer border + filled dot, color-coded. */
function Mark({ diet, size = 12 }: { diet: Diet; size?: number }) {
  const p = PRESET[diet];
  if (diet === "vegan") {
    // Leaf-style glyph for vegan
    return (
      <span
        aria-hidden
        style={{
          width: size,
          height: size,
          borderRadius: 3,
          border: `1.5px solid ${p.markBorder}`,
          background: p.markBg,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          color: p.markBorder,
          fontSize: size * 0.85,
          fontWeight: 900,
          lineHeight: 1,
        }}
      >
        ✦
      </span>
    );
  }
  return (
    <span
      aria-hidden
      style={{
        width: size,
        height: size,
        borderRadius: 3,
        border: `1.5px solid ${p.markBorder}`,
        background: p.markBg,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <span
        style={{
          width: size * 0.5,
          height: size * 0.5,
          borderRadius: 999,
          background: p.mark,
          display: "block",
        }}
      />
    </span>
  );
}

export function DietLabel({
  diet,
  size = "sm",
  style,
  iconOnly = false,
}: {
  diet?: Diet;
  size?: "sm" | "md";
  style?: CSSProperties;
  /** Show only the FSSAI-style mark without the pill text. */
  iconOnly?: boolean;
}) {
  if (!diet || diet === "non-vegan") return null;
  const p = PRESET[diet];
  const isMd = size === "md";
  const markSize = isMd ? 14 : 12;

  if (iconOnly) {
    return (
      <span
        aria-label={p.tooltip}
        title={p.tooltip}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 4,
          background: "rgba(255,253,248,0.92)",
          border: `1px solid ${p.border}`,
          borderRadius: 6,
          boxShadow: "0 1px 2px rgba(20,12,4,0.08)",
          backdropFilter: "blur(2px)",
          ...style,
        }}
      >
        <Mark diet={diet} size={markSize} />
      </span>
    );
  }

  return (
    <span
      aria-label={p.tooltip}
      title={p.tooltip}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 5,
        background: p.bg,
        color: p.fg,
        border: `1px solid ${p.border}`,
        boxShadow: "0 4px 14px -6px rgba(20,12,4,0.25), inset 0 1px 0 rgba(255,255,255,0.55)",
        fontSize: isMd ? 12 : 10.5,
        fontWeight: 700,
        letterSpacing: "0.04em",
        textTransform: "uppercase",
        padding: isMd ? "5px 10px" : "4px 8px",
        borderRadius: 999,
        lineHeight: 1,
        whiteSpace: "nowrap",
        width: isMd ? 110 : 100,
        height: isMd ? 28 : 24,
        boxSizing: "border-box",
        backdropFilter: "blur(14px) saturate(160%)",
        ...style,
      }}
    >
      <Mark diet={diet} size={markSize} />
      {p.label}
    </span>
  );
}

export function DietLabelRow({ diet }: { diet?: Diet }) {
  if (!diet || diet === "non-vegan") return null;
  const p = PRESET[diet];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "6px 0 4px" }}>
      <DietLabel diet={diet} size="md" />
      <span style={{ fontSize: 13, color: "var(--ink-soft, #6b5a44)" }}>{p.tooltip}</span>
    </div>
  );
}

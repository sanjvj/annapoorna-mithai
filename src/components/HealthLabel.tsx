import type { CSSProperties } from "react";

type Grade = "green" | "amber" | "red";

const PRESET: Record<
  Grade,
  { label: string; dot: string; bg: string; fg: string; border: string; tooltip: string }
> = {
  green: {
    label: "Healthy",
    dot: "#1f8a4c",
    bg: "rgba(193,234,206,0.55)",
    fg: "#0b4a27",
    border: "rgba(31,138,76,0.35)",
    tooltip: "Healthy — low sugar, no preservatives, wholesome ingredients.",
  },
  amber: {
    label: "Balanced",
    dot: "#c48a14",
    bg: "rgba(248,222,160,0.55)",
    fg: "#6a4607",
    border: "rgba(196,138,20,0.38)",
    tooltip: "Balanced — moderate sugar, fewer preservatives. Enjoy in moderation.",
  },
  red: {
    label: "Indulgent",
    dot: "#b8341f",
    bg: "rgba(248,196,184,0.55)",
    fg: "#6a180c",
    border: "rgba(184,52,31,0.38)",
    tooltip: "Indulgent — higher in sugar or fats. A festive treat.",
  },
};

export function HealthLabel({
  grade,
  label,
  size = "sm",
  style,
}: {
  grade?: Grade;
  /** Optional override of the pill text. */
  label?: string;
  size?: "sm" | "md";
  style?: CSSProperties;
}) {
  if (!grade) return null;
  const p = PRESET[grade];
  const isMd = size === "md";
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
      <span
        aria-hidden
        style={{
          width: isMd ? 8 : 6,
          height: isMd ? 8 : 6,
          borderRadius: 999,
          background: p.dot,
          boxShadow: `0 0 0 2px rgba(255,255,255,0.5)`,
          flexShrink: 0,
        }}
      />
      {label ?? p.label}
    </span>
  );
}

/** Full row variant with the grade pill plus a one-line description.
 *  Use this on the product detail page under the title. */
export function HealthLabelRow({ grade, label }: { grade?: Grade; label?: string }) {
  if (!grade) return null;
  const p = PRESET[grade];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "10px 0 4px" }}>
      <HealthLabel grade={grade} label={label} size="md" />
      <span style={{ fontSize: 13, color: "var(--ink-soft, #6b5a44)" }}>{p.tooltip}</span>
    </div>
  );
}

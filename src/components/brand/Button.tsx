import { type ButtonHTMLAttributes, type ReactNode } from "react";

type Variant = "primary" | "ghost" | "gold";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

export function Button({ variant = "primary", children, style, ...rest }: Props) {
  const base: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: "14px 26px",
    borderRadius: 999,
    fontWeight: 600,
    fontFamily: "inherit",
    fontSize: 15,
    cursor: "pointer",
    border: "none",
    transition: "transform 0.18s ease, background 0.18s ease, color 0.18s ease",
  };

  const variants: Record<Variant, React.CSSProperties> = {
    primary: { background: "var(--kumkum)", color: "#fff" },
    ghost: {
      background: "transparent",
      color: "var(--ink)",
      boxShadow: "inset 0 0 0 1.6px var(--ink)",
    },
    gold: { background: "var(--gold-soft)", color: "var(--kumkum-deep)" },
  };

  return (
    <button
      {...rest}
      className={"lv-btn lv-btn-" + variant + (rest.className ? " " + rest.className : "")}
      style={{ ...base, ...variants[variant], ...style }}
    >
      {children}
      <style>{`
        .lv-btn:active { transform: translateY(1px); }
        .lv-btn-primary:hover { background: var(--kumkum-deep) !important; }
        .lv-btn-ghost:hover { background: var(--ink) !important; color: var(--mawa) !important; }
        .lv-btn-gold:hover { background: #fff !important; }
      `}</style>
    </button>
  );
}

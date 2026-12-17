import { Diamond } from "./Diamond";

export function Eyebrow({ label }: { label: string }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "var(--kumkum)",
      }}
    >
      <Diamond />
      {label}
    </span>
  );
}

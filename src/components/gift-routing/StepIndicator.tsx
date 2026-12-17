import { Check } from "lucide-react";

const STEPS = ["Recipients", "Assign", "Review"] as const;

export default function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  return (
    <div
      className="am-step-indicator"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        maxWidth: 640,
        margin: "0 auto",
        gap: 0,
      }}
    >
      {STEPS.map((label, i) => {
        const num = (i + 1) as 1 | 2 | 3;
        const done = num < step;
        const active = num === step;
        return (
          <div
            key={label}
            style={{
              display: "flex",
              alignItems: "center",
              flex: i === STEPS.length - 1 ? "0 0 auto" : "1 1 0",
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                flex: "0 0 auto",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  display: "grid",
                  placeItems: "center",
                  background: done ? "var(--green)" : active ? "var(--kumkum)" : "var(--white)",
                  color: done || active ? "var(--white)" : "var(--ink-soft)",
                  border: !done && !active ? "1px solid var(--line)" : "none",
                  boxShadow: active ? "0 0 0 4px rgba(162,27,27,0.15)" : "none",
                  fontFamily: "var(--font-serif)",
                  fontSize: 15,
                  transition: "all 0.2s ease",
                }}
              >
                {done ? <Check size={18} strokeWidth={3} /> : num}
              </div>
              <div
                className="am-step-label"
                style={{
                  fontSize: 12,
                  fontFamily: active ? "var(--font-serif)" : "var(--font-sans)",
                  color: done ? "var(--green)" : active ? "var(--kumkum)" : "var(--ink-soft)",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </div>
            </div>
            {i < STEPS.length - 1 && (
              <div
                style={{
                  height: 2,
                  flex: 1,
                  marginTop: -22,
                  background: done ? "var(--green)" : "var(--line)",
                  transition: "background 0.4s ease",
                  minWidth: 24,
                }}
              />
            )}
          </div>
        );
      })}
      <style>{`
        @media (max-width: 640px) {
          .am-step-indicator .am-step-label { display: none; }
        }
      `}</style>
    </div>
  );
}

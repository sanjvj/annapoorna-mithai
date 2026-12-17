import { useEffect, useRef, useState } from "react";

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const target = useRef({ x: -50, y: -50 });
  const current = useRef({ x: -50, y: -50 });
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<"default" | "link" | "card">("default");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    const isNarrow = window.matchMedia("(max-width: 900px)").matches;
    if (isTouch || isNarrow) return;
    setEnabled(true);
    document.body.classList.add("am-no-cursor");

    const onMove = (e: MouseEvent) => {
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${e.clientX - 4}px, ${e.clientY - 4}px)`;
      }
      const el = e.target as HTMLElement | null;
      if (!el) return;
      if (el.closest(".am-prod-card, .am-cat-tile")) setMode("card");
      else if (el.closest("a, button, [role=button], input, textarea, select, label"))
        setMode("link");
      else setMode("default");
    };

    let raf = 0;
    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.15;
      current.current.y += (target.current.y - current.current.y) * 0.15;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${current.current.x - 18}px, ${current.current.y - 18}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("mousemove", onMove);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.body.classList.remove("am-no-cursor");
    };
  }, []);

  if (!enabled) return null;

  const ringScale = mode === "link" ? 1.5 : mode === "card" ? 1.4 : 1;
  const ringOpacity = mode === "link" ? 0.2 : mode === "card" ? 0.5 : 0.4;
  const dotScale = mode === "link" ? 0.3 : 1;

  return (
    <>
      <div
        ref={dotRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: "var(--kumkum)",
          pointerEvents: "none",
          zIndex: 99999,
          transition: "transform 0.05s linear, scale 0.2s ease",
          scale: String(dotScale),
        }}
      />
      <div
        ref={ringRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: 36,
          height: 36,
          borderRadius: "50%",
          border: "1.5px solid var(--kumkum)",
          opacity: ringOpacity,
          pointerEvents: "none",
          zIndex: 99998,
          transition: "scale 0.2s ease, opacity 0.2s ease",
          scale: String(ringScale),
          display: "grid",
          placeItems: "center",
          color: "var(--kumkum)",
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        {mode === "card" ? "+" : ""}
      </div>
    </>
  );
}

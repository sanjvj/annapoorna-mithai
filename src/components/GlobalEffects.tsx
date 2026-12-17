import { useEffect } from "react";

/**
 * Wires up site-wide micro-interactions that don't belong to any one component:
 * - Magnetic buttons on .lv-btn-primary and .lv-btn-gold (desktop only)
 */
export function GlobalEffects() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const RADIUS = 60;
    const STRENGTH = 0.3;
    const tracked = new WeakMap<Element, { x: number; y: number }>();

    function onMove(e: MouseEvent) {
      const btns = document.querySelectorAll<HTMLElement>(".lv-btn-primary, .lv-btn-gold");
      btns.forEach((btn) => {
        const r = btn.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < RADIUS + Math.max(r.width, r.height) / 2) {
          const tx = dx * STRENGTH;
          const ty = dy * STRENGTH;
          tracked.set(btn, { x: tx, y: ty });
          btn.style.transition = "transform 0.15s ease";
          btn.style.transform = `translate(${tx}px, ${ty}px)`;
        } else if (tracked.has(btn)) {
          tracked.delete(btn);
          btn.style.transition = "transform 0.4s cubic-bezier(0.34,1.56,0.64,1)";
          btn.style.transform = "translate(0,0)";
        }
      });
    }

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return null;
}

import { useRef } from "react";

/**
 * Reusable "fly to cart" animation hook.
 *
 * Usage:
 *   const { sourceRef, triggerAnimation } = useAddToCartAnimation();
 *   <div ref={sourceRef as any}> ...product visual... </div>
 *   <button onClick={() => { triggerAnimation(); addToCart(p); }}>Add</button>
 *
 * You can also pass an explicit source element to triggerAnimation(el).
 * On mobile (<= 768px) the arc flight is skipped — only the cart icon
 * bounce + badge flip runs (since the CartContext update drives the badge).
 */
export function useAddToCartAnimation<T extends HTMLElement = HTMLElement>() {
  const sourceRef = useRef<T | null>(null);

  function bounceCartIcon() {
    if (typeof document === "undefined") return;
    const icon = document.querySelector<HTMLElement>('[data-am-icon="cart"]');
    if (!icon) return;
    icon.classList.remove("am-cart-pop");
    // force reflow so the animation can restart
    void icon.offsetWidth;
    icon.classList.add("am-cart-pop");
  }

  function triggerAnimation(overrideEl?: HTMLElement | null) {
    if (typeof window === "undefined") {
      return;
    }

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const sourceEl = overrideEl ?? sourceRef.current;
    const target = document.querySelector<HTMLElement>('[data-am-icon="cart"]');

    // Always bounce — even on mobile or when source is missing.
    if (!sourceEl || !target || isMobile) {
      bounceCartIcon();
      return;
    }

    const start = sourceEl.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const clone = document.createElement("div");
    Object.assign(clone.style, {
      position: "fixed",
      left: `${start.left + start.width / 2 - 20}px`,
      top: `${start.top + start.height / 2 - 20}px`,
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      background: "radial-gradient(circle at 50% 36%, #fff, var(--mawa-2) 70%, #ecdcbb)",
      boxShadow: "0 12px 28px -10px rgba(122,18,18,0.4)",
      zIndex: "9999",
      pointerEvents: "none",
    } as Partial<CSSStyleDeclaration>);
    document.body.appendChild(clone);

    const dx = targetRect.left + targetRect.width / 2 - (start.left + start.width / 2);
    const dy = targetRect.top + targetRect.height / 2 - (start.top + start.height / 2);

    const anim = clone.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        {
          transform: `translate(${dx * 0.5}px, ${dy * 0.3 - 80}px) scale(0.8)`,
          opacity: 0.9,
          offset: 0.5,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(0.2)`,
          opacity: 0,
        },
      ],
      { duration: 700, easing: "cubic-bezier(0.4,0,0.2,1)" },
    );
    anim.onfinish = () => {
      clone.remove();
      bounceCartIcon();
    };
  }

  return { sourceRef, triggerAnimation };
}

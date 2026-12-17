import { useEffect, useState } from "react";
import { X } from "lucide-react";

const KEY = "am_promo_dismissed_v1";

export function PromoBanner() {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) === "1") setOpen(false);
    } catch {}
  }, []);

  if (!open) return null;

  return (
    <div
      style={{
        position: "relative",
        background: "var(--ink)",
        color: "var(--mawa)",
        fontSize: 12.5,
        fontWeight: 500,
        textAlign: "center",
        padding: "9px 44px",
      }}
    >
      <span>
        🎁 Free delivery on orders above ₹1,000 · Use code{" "}
        <b style={{ color: "var(--gold-soft)" }}>SWEET10</b> for 10% off
      </span>
      <button
        aria-label="Dismiss promo"
        onClick={() => {
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
          setOpen(false);
        }}
        style={{
          position: "absolute",
          right: 10,
          top: "50%",
          transform: "translateY(-50%)",
          background: "transparent",
          border: "none",
          color: "var(--mawa)",
          cursor: "pointer",
          padding: 4,
          display: "inline-flex",
          opacity: 0.75,
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
}

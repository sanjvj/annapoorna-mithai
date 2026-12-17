import { useEffect, useState } from "react";

const TAGLINE = "Handmade in Madurai since 2016";

export function PageLoader() {
  const [show, setShow] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return !sessionStorage.getItem("am_loader_seen");
    } catch {
      return false;
    }
  });
  const [splitting, setSplitting] = useState(false);

  useEffect(() => {
    if (!show) return;
    try {
      sessionStorage.setItem("am_loader_seen", "1");
    } catch {}
    const t1 = setTimeout(() => setSplitting(true), 1600);
    const t2 = setTimeout(() => setShow(false), 2150);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = "";
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 999,
        pointerEvents: "none",
      }}
    >
      {/* Top half */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "50vh",
          background: "var(--kumkum)",
          transform: splitting ? "translateY(-100%)" : "translateY(0)",
          transition: "transform 0.5s cubic-bezier(0.76,0,0.24,1)",
        }}
      />
      {/* Bottom half */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: "50vh",
          background: "var(--kumkum)",
          transform: splitting ? "translateY(100%)" : "translateY(0)",
          transition: "transform 0.5s cubic-bezier(0.76,0,0.24,1)",
        }}
      />
      {/* Content */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          opacity: splitting ? 0 : 1,
          transition: "opacity 0.3s ease",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: "50%",
              background: "rgba(255,255,255,0.12)",
              border: "1.5px solid rgba(255,253,248,0.5)",
              color: "#fff",
              display: "grid",
              placeItems: "center",
              fontFamily: "var(--font-serif)",
              fontWeight: 700,
              fontSize: 22,
              animation: "am-loader-pop 0.6s cubic-bezier(0.34,1.56,0.64,1) both",
            }}
          >
            A
          </div>
          <div
            style={{
              fontFamily: "var(--font-serif)",
              fontStyle: "italic",
              color: "var(--gold-soft)",
              fontSize: 15,
              letterSpacing: "0.01em",
            }}
          >
            {TAGLINE.split("").map((c, i) => (
              <span
                key={i}
                style={{
                  opacity: 0,
                  display: "inline-block",
                  whiteSpace: "pre",
                  animation: `am-loader-letter 0.3s ease forwards`,
                  animationDelay: `${600 + i * 40}ms`,
                }}
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
      {/* Progress bar */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 2,
          background: "var(--gold-soft)",
          width: "100%",
          transformOrigin: "left center",
          animation: "am-loader-bar 1.4s ease forwards",
          opacity: splitting ? 0 : 1,
        }}
      />
      <style>{`
        @keyframes am-loader-pop {
          0% { transform: scale(0.6); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes am-loader-letter {
          to { opacity: 1; }
        }
        @keyframes am-loader-bar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}

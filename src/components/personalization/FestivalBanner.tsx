import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, X } from "lucide-react";
import { listFestivals } from "@/lib/personalization.functions";

const SESSION_KEY = "am_festival_dismissed_v1";

export function FestivalBanner() {
  const fn = useServerFn(listFestivals);
  const { data } = useQuery({
    queryKey: ["festivals"],
    queryFn: () => fn(),
    staleTime: 60 * 60 * 1000,
  });
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(SESSION_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  const next = data?.[0];
  if (dismissed || !next) return null;

  const days = Math.max(
    0,
    Math.ceil((new Date(next.date).getTime() - Date.now()) / (24 * 60 * 60 * 1000)),
  );
  if (days > 45) return null;

  function dismiss() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {}
    setDismissed(true);
  }

  return (
    <div
      style={{
        background: "linear-gradient(90deg, var(--saffron, #E89B30), var(--kumkum, #A21B1B))",
        color: "#fff",
      }}
    >
      <div
        style={{
          maxWidth: "var(--maxw)",
          margin: "0 auto",
          padding: "10px var(--pad)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          fontSize: 13.5,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
          <Sparkles size={16} style={{ flexShrink: 0 }} />
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            <strong>{next.name}</strong> is{" "}
            {days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`} — explore our festive
            boxes.
          </span>
          <Link
            to="/shop"
            style={{
              color: "#fff",
              fontWeight: 700,
              textDecoration: "underline",
              whiteSpace: "nowrap",
            }}
          >
            Shop now →
          </Link>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          style={{
            background: "transparent",
            border: "none",
            color: "#fff",
            cursor: "pointer",
            padding: 4,
            opacity: 0.9,
          }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}

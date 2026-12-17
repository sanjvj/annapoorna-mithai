import { ArrowRight } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Eyebrow } from "@/components/brand";
import { useToast } from "@/components/brand/Toast";
import { blogPosts } from "@/data/mockData";

const GRADIENTS = [
  "linear-gradient(135deg, #f7d6b3, #c98a2b)",
  "linear-gradient(135deg, #fbe6c2, #e3c766)",
  "linear-gradient(135deg, #f1c0a5, #A21B1B)",
];

export default function JournalPage() {
  const { show } = useToast();

  return (
    <Layout>
      <section
        style={{
          maxWidth: "var(--maxw)",
          margin: "0 auto",
          padding: "clamp(40px, 6vw, 80px) var(--pad)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <Eyebrow label="The Journal" />
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(32px, 5vw, 52px)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              color: "var(--ink)",
              marginTop: 12,
            }}
          >
            Stories from our kitchen
          </h1>
          <p
            style={{
              color: "var(--ink-soft)",
              fontSize: 15.5,
              marginTop: 10,
              maxWidth: 560,
              marginInline: "auto",
            }}
          >
            Recipes, traditions and the heritage behind every sweet we make.
          </p>
        </div>

        <div className="am-journal-grid">
          {blogPosts.map((p, i) => (
            <article
              key={p.slug}
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r-lg)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.25s ease, box-shadow 0.25s ease",
              }}
              className="am-journal-card"
            >
              <div
                style={{
                  aspectRatio: "16 / 10",
                  background: GRADIENTS[i % GRADIENTS.length],
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {p.image ? (
                  <img
                    src={p.image}
                    alt={p.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transition: "transform 0.4s ease",
                    }}
                    className="am-journal-img"
                  />
                ) : (
                  <div
                    style={{ width: "100%", height: "100%", display: "grid", placeItems: "center" }}
                  >
                    <div
                      style={{
                        fontFamily: "var(--font-serif)",
                        fontSize: 86,
                        color: "rgba(255,255,255,0.35)",
                        fontWeight: 700,
                      }}
                    >
                      {p.title.charAt(0)}
                    </div>
                  </div>
                )}
                <div
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    background: "rgba(255,255,255,0.92)",
                    color: "var(--kumkum)",
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "5px 10px",
                    borderRadius: 999,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    zIndex: 2,
                  }}
                >
                  {p.category}
                </div>
                <div
                  style={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    background: "rgba(20,12,8,0.7)",
                    color: "#fff",
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "5px 10px",
                    borderRadius: 999,
                    zIndex: 2,
                  }}
                >
                  {p.readTime}
                </div>
              </div>
              <div
                style={{ padding: 22, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}
              >
                <h2
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 21,
                    fontWeight: 600,
                    color: "var(--ink)",
                    lineHeight: 1.25,
                    letterSpacing: "-0.015em",
                  }}
                >
                  {p.title}
                </h2>
                <p style={{ fontSize: 14, color: "var(--ink-soft)", lineHeight: 1.65, margin: 0 }}>
                  {p.excerpt}
                </p>
                <a
                  href={
                    p.link ||
                    "https://www.instagram.com/annapoornamithai?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    marginTop: "auto",
                    color: "var(--kumkum)",
                    fontWeight: 700,
                    fontSize: 13.5,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    alignSelf: "flex-start",
                  }}
                >
                  Read more <ArrowRight size={14} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <style>{`
        .am-journal-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
        .am-journal-card:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
        @media (max-width: 900px) { .am-journal-grid { grid-template-columns: 1fr; } }
      `}</style>
    </Layout>
  );
}

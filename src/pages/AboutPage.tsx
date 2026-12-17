import { Layout } from "@/components/layout/Layout";
import { Eyebrow } from "@/components/brand";
import { Leaf, BookOpen, ShieldCheck } from "lucide-react";

const TIMELINE = [
  {
    year: "2016",
    title: "Founded in Madurai",
    desc: "Annapoorna started in a small home kitchen with three classic recipes.",
  },
  {
    year: "2017",
    title: "First 100 orders",
    desc: "Word spread quickly across town. We outgrew the home kitchen.",
  },
  {
    year: "2019",
    title: "FSSAI Certification",
    desc: "Our processes were certified and we moved into a dedicated facility.",
  },
  {
    year: "2021",
    title: "Launched online shipping",
    desc: "Sweets started travelling — first across Tamil Nadu, then all of India.",
  },
  {
    year: "2023",
    title: "2,000 happy customers",
    desc: "A milestone we celebrated with a free dabba of motichoor for every order that week.",
  },
  {
    year: "2025",
    title: "Expanding to gifting",
    desc: "Corporate hampers, festive boxes and bespoke baskets — gifting, our way.",
  },
];

const VALUES = [
  {
    icon: <Leaf size={26} />,
    title: "Pure Ingredients",
    desc: "Desi cow ghee, single-origin nuts, and no shortcuts.",
  },
  {
    icon: <BookOpen size={26} />,
    title: "Traditional Recipes",
    desc: "Passed down through three generations of the same family.",
  },
  {
    icon: <ShieldCheck size={26} />,
    title: "Certified Quality",
    desc: "FSSAI certified facility, made and packed by hand every day.",
  },
];

export default function AboutPage() {
  return (
    <Layout>
      {/* Hero */}
      <section
        style={{
          maxWidth: "var(--maxw)",
          margin: "0 auto",
          padding: "clamp(48px, 7vw, 90px) var(--pad)",
        }}
      >
        <div className="am-about-hero">
          <div>
            <Eyebrow label="Our Story" />
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(36px, 5.5vw, 60px)",
                fontWeight: 600,
                letterSpacing: "-0.025em",
                lineHeight: 1.05,
                color: "var(--ink)",
                marginTop: 14,
              }}
            >
              Born in Madurai.
              <br />
              Made with love.
            </h1>
            <p
              style={{
                color: "var(--ink-soft)",
                fontSize: "clamp(15px, 1.6vw, 17px)",
                lineHeight: 1.75,
                marginTop: 22,
                maxWidth: 520,
              }}
            >
              At Annapoorna Mithai, we specialize in crafting mouthwatering vegetarian, Jain, and
              vegan dishes that are as nutritious as they are delicious. Our diverse menu includes
              everything from hot&nbsp;jalebi&nbsp;to Savory&nbsp;chaat, and our cozy ambiance makes
              it the perfect spot for all occasions. We also offer unique return gifts
              like&nbsp;indoor plants&nbsp;and&nbsp;sweet gift boxes. Our goal is simple: to provide
              a dining experience that leaves you satisfied, healthy, and coming back for more. With
              over four decades of legacy, we continue to evolve, now
              offering&nbsp;Direct-to-Consumer (D2C)&nbsp;services to bring our delights to you,
              wherever you are.
            </p>
          </div>
          <div
            style={{
              height: 400,
              borderRadius: "var(--r-lg)",
              background:
                "radial-gradient(circle at 30% 30%, var(--mawa), var(--mawa-2) 55%, #c8a76a)",
              position: "relative",
              overflow: "hidden",
              border: "1px solid var(--line)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                fontFamily: "var(--font-serif)",
                color: "var(--kumkum)",
                fontSize: 120,
                opacity: 0.18,
              }}
            >
              அ
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section
        style={{ background: "var(--mawa-2)", padding: "clamp(56px, 8vw, 88px) var(--pad)" }}
      >
        <div style={{ maxWidth: "var(--maxw)", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(26px, 3.6vw, 36px)",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
              }}
            >
              What we stand for
            </h2>
          </div>
          <div className="am-values-grid">
            {VALUES.map((v) => (
              <div
                key={v.title}
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r-lg)",
                  padding: 28,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 999,
                    background: "var(--rosewater)",
                    color: "var(--kumkum)",
                    display: "grid",
                    placeItems: "center",
                    margin: "0 auto 16px",
                  }}
                >
                  {v.icon}
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 20,
                    fontWeight: 600,
                    color: "var(--ink)",
                  }}
                >
                  {v.title}
                </h3>
                <p
                  style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 8, lineHeight: 1.6 }}
                >
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section style={{ background: "var(--white)", padding: "clamp(56px, 8vw, 96px) var(--pad)" }}>
        <div style={{ maxWidth: 760, margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(26px, 3.6vw, 36px)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "var(--ink)",
              textAlign: "center",
              marginBottom: 44,
            }}
          >
            Our Journey
          </h2>
          <div style={{ position: "relative", paddingLeft: 28 }}>
            <div
              style={{
                position: "absolute",
                left: 7,
                top: 6,
                bottom: 6,
                width: 2,
                background: "var(--line)",
              }}
            />
            {TIMELINE.map((t) => (
              <div key={t.year} style={{ position: "relative", paddingBottom: 28 }}>
                <div
                  style={{
                    position: "absolute",
                    left: -28,
                    top: 6,
                    width: 16,
                    height: 16,
                    borderRadius: 999,
                    background: "var(--kumkum)",
                    border: "3px solid var(--white)",
                    boxShadow: "0 0 0 1px var(--line)",
                  }}
                />
                <div
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 20,
                    fontWeight: 700,
                    color: "var(--kumkum)",
                  }}
                >
                  {t.year}
                </div>
                <div style={{ fontSize: 16, fontWeight: 600, color: "var(--ink)", marginTop: 2 }}>
                  {t.title}
                </div>
                <p
                  style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 6, lineHeight: 1.65 }}
                >
                  {t.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Founder */}
      <section style={{ background: "var(--mawa)", padding: "clamp(56px, 8vw, 88px) var(--pad)" }}>
        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(26px, 3.6vw, 36px)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "var(--kumkum)",
              textAlign: "center",
              marginBottom: 36,
            }}
          >
            Zero to Success Journey
          </h2>

          <div
            className="am-founder-card"
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-lg)",
              padding: "clamp(24px, 4vw, 40px)",
              boxShadow: "var(--shadow)",
              display: "grid",
              gridTemplateColumns: "minmax(180px, 220px) 1fr",
              gap: "clamp(24px, 4vw, 48px)",
              alignItems: "center",
            }}
          >
            <div
              className="am-founder-left"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: 12,
              }}
            >
              <img
                src="/images/founder.jpg"
                alt="Arulsujanesh GK — Founder"
                style={{
                  width: 130,
                  height: 130,
                  borderRadius: "50%",
                  objectFit: "cover",
                  boxShadow: "0 12px 28px -14px rgba(122,18,18,0.4)",
                  border: "3px solid var(--white)",
                }}
              />
              <div
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "var(--ink)",
                }}
              >
                Arulsujanesh GK
              </div>
              <span
                style={{
                  background: "var(--rosewater)",
                  color: "var(--kumkum)",
                  fontSize: 12,
                  fontWeight: 600,
                  borderRadius: 999,
                  padding: "4px 14px",
                }}
              >
                Founder
              </span>
            </div>

            <div className="am-founder-right">
              <Eyebrow label="Our Founder" />
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: "clamp(24px, 3vw, 32px)",
                  fontWeight: 600,
                  letterSpacing: "-0.02em",
                  color: "var(--ink)",
                  margin: "10px 0 14px",
                }}
              >
                Zero to Success Journey
              </h3>
              <p
                style={{
                  fontSize: 14.5,
                  color: "var(--ink-soft)",
                  lineHeight: 1.75,
                  maxWidth: "58ch",
                }}
              >
                I'm Arulsujanesh GK, the founder of Annapoorna Mithai. My journey began as a civil
                engineer, but answering the call of my family business led me to transform a small
                restaurant into a thriving destination. I faced many challenges, but with
                persistence, learning, and a love for good food, I've created a place where
                tradition and innovation meet. I'm passionate about offering more than just food —
                it's about creating memories and building a legacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Certifications strip */}
      <section
        style={{ background: "var(--ink)", color: "var(--mawa)", padding: "28px var(--pad)" }}
      >
        <div
          style={{
            maxWidth: "var(--maxw)",
            margin: "0 auto",
            display: "flex",
            justifyContent: "center",
            gap: 48,
            flexWrap: "wrap",
            textAlign: "center",
          }}
        >
          {[
            { l: "FSSAI Certified", s: "Lic. 12345678901234" },
            { l: "No Artificial Colours", s: "Ever, in any product" },
            { l: "Handmade Daily", s: "Fresh from our kitchen" },
          ].map((c) => (
            <div key={c.l} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span
                style={{
                  color: "var(--gold-soft)",
                  fontFamily: "var(--font-serif)",
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                {c.l}
              </span>
              <span style={{ color: "rgba(251,244,230,0.65)", fontSize: 12 }}>{c.s}</span>
            </div>
          ))}
        </div>
      </section>

      <style>{`
        .am-about-hero { display: grid; grid-template-columns: 1.05fr 0.95fr; gap: clamp(32px, 5vw, 64px); align-items: center; }
        .am-values-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .am-founder-link:hover { text-decoration: underline; }
        @media (max-width: 720px) {
          .am-founder-card { grid-template-columns: 1fr !important; text-align: center; }
          .am-founder-right { text-align: center; }
          .am-founder-right p { margin-left: auto; margin-right: auto; }
        }
        @media (max-width: 900px) {
          .am-about-hero { grid-template-columns: 1fr; }
          .am-values-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </Layout>
  );
}

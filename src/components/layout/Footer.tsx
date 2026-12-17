import { Link } from "@tanstack/react-router";
import { Instagram, Facebook, Youtube, MapPin, Phone, Mail, Clock } from "lucide-react";
import { BrandMark } from "./BrandMark";

const QUICK = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  // { label: "Return Gifts", to: "/return-gifts" },
  { label: "Bulk Orders", to: "/bulk-order" },
  { label: "Corporate Orders", to: "/corporate" },

  { label: "Journal", to: "/journal" },
  { label: "About Us", to: "/about" },
  { label: "Contact", to: "/contact" },
];

const CATS = [
  { label: "Sweets", to: "/shop/sweets" },
  { label: "Savouries", to: "/shop/savouries" },
  { label: "Healthy Snacks", to: "/shop/healthy" },
  // { label: "Return Gifts", to: "/return-gifts" },
  { label: "Bestsellers", to: "/shop" },
  { label: "New Arrivals", to: "/shop" },
];

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h3
      style={{
        fontFamily: "var(--font-serif)",
        fontSize: 15,
        color: "var(--gold-soft)",
        fontWeight: 600,
        marginBottom: 16,
      }}
    >
      {children}
    </h3>
  );
}

function SocialBtn({
  label,
  children,
  href,
}: {
  label: string;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className="am-social"
      style={{
        width: 36,
        height: 36,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(251,244,230,0.08)",
        color: "var(--mawa)",
        transition: "background 0.2s ease, color 0.2s ease",
      }}
    >
      {children}
    </a>
  );
}

export function Footer() {
  return (
    <footer
      style={{
        marginTop: 80,
        background: "var(--ink)",
        color: "var(--mawa)",
        padding: "56px var(--pad) 24px",
      }}
    >
      <div style={{ maxWidth: "var(--maxw)", margin: "0 auto" }}>
        <div
          className="am-footer-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "1.4fr 1fr 1fr 1.3fr",
            gap: 48,
          }}
        >
          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <img
                src="/1.png"
                alt="Annapoorna Mithai"
                style={{
                  height: 38,
                  width: "auto",
                  objectFit: "contain",
                  background: "rgba(255,255,255,0.95)",
                  padding: "5px 14px",
                  borderRadius: 8,
                }}
              />
            </div>
            <p
              style={{
                marginTop: 16,
                fontSize: 13.5,
                lineHeight: 1.6,
                color: "rgba(251,244,230,0.7)",
                maxWidth: 280,
              }}
            >
              Handmade sweets, savouries & gifting from Madurai since 2016.
            </p>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginTop: 18,
                background: "var(--kumkum)",
                color: "#fff",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.05em",
                padding: "6px 12px",
                borderRadius: 999,
              }}
            >
              FSSAI Certified
            </span>
          </div>

          {/* Quick links */}
          <div>
            <Heading>Quick Links</Heading>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
              {QUICK.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="am-foot-link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <Heading>Categories</Heading>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
              {CATS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="am-foot-link">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <Heading>Contact</Heading>
            <ul
              style={{
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: 12,
                fontSize: 13.5,
                color: "rgba(251,244,230,0.78)",
              }}
            >
              <li style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <MapPin
                  size={15}
                  style={{ marginTop: 2, color: "var(--gold-soft)", flexShrink: 0 }}
                />
                <span>
                  12/2, Ram Nagar, Bypass Road, Near Aparna Tower, Madurai, Tamil Nadu 625016
                </span>
              </li>
              <li style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Phone
                  size={15}
                  style={{ marginTop: 2, color: "var(--gold-soft)", flexShrink: 0 }}
                />
                <a href="tel:+919600200484" style={{ color: "inherit", textDecoration: "none" }}>
                  +91 96002 00484
                </a>
              </li>
              <li style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Mail
                  size={15}
                  style={{ marginTop: 2, color: "var(--gold-soft)", flexShrink: 0 }}
                />
                <a
                  href="mailto:hello@annapoornamithai.com"
                  style={{ color: "inherit", textDecoration: "none" }}
                >
                  hello@annapoornamithai.com
                </a>
              </li>
              <li style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Clock
                  size={15}
                  style={{ marginTop: 2, color: "var(--gold-soft)", flexShrink: 0 }}
                />
                <span>Mon–Sun 8:00 am – 10:40 pm</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="am-footer-bottom"
          style={{
            marginTop: 48,
            paddingTop: 22,
            borderTop: "1px solid rgba(251,244,230,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            fontSize: 12.5,
            color: "rgba(251,244,230,0.6)",
          }}
        >
          <span>© 2025 Annapoorna Mithai. Made with love in Madurai.</span>
          <div style={{ display: "flex", gap: 10 }}>
            <SocialBtn
              label="Instagram"
              href="https://www.instagram.com/annapoornamithai?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
            >
              <Instagram size={16} />
            </SocialBtn>
            <SocialBtn label="Facebook" href="https://www.facebook.com/annapoornamithai">
              <Facebook size={16} />
            </SocialBtn>
            <SocialBtn label="YouTube" href="https://www.youtube.com/@annapoornamithai">
              <Youtube size={16} />
            </SocialBtn>
          </div>
        </div>
      </div>

      <style>{`
        .am-foot-link {
          font-size: 13.5px;
          color: rgba(251,244,230,0.7);
          transition: color 0.18s ease;
        }
        .am-foot-link:hover { color: var(--gold-soft); }
        .am-social:hover { background: var(--gold-soft); color: var(--ink); }
        @media (max-width: 820px) {
          .am-footer-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 32px !important;
          }
        }
        @media (max-width: 520px) {
          .am-footer-grid { grid-template-columns: 1fr !important; }
          .am-footer-bottom { flex-direction: column !important; text-align: center; }
        }
      `}</style>
    </footer>
  );
}

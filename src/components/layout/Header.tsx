import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Search, Heart, ShoppingBag, Menu, X, ChevronDown, User } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/hooks/useAuth";
import { Badge } from "@/components/brand";
import { BrandMark } from "./BrandMark";

const NAV: Array<{ label: string; to: string }> = [
  { label: "Shop", to: "/shop" },
  // { label: "Return Gifts", to: "/return-gifts" },
  { label: "Bulk Orders", to: "/bulk-order" },
  { label: "Journal", to: "/journal" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

type ShopLink = {
  label: string;
  to: string;
  divider?: boolean;
  highlight?: boolean;
  icon?: string;
};
const SHOP_LINKS: ShopLink[] = [
  { label: "Sweets", to: "/shop/sweets" },
  { label: "Savouries", to: "/shop/savouries" },
  { label: "Healthy Snacks", to: "/shop/healthy" },
  // { label: "Gift Boxes", to: "/shop/gifts" },
  { label: "Bulk Orders", to: "/bulk-order", divider: true, highlight: true, icon: "🎁" },
  { label: "All Products", to: "/shop" },
];

function IconButton({
  label,
  count,
  children,
  to,
  onClick,
  dataAttr,
}: {
  label: string;
  count?: number;
  children: React.ReactNode;
  to?: string;
  onClick?: () => void;
  dataAttr?: string;
}) {
  const inner = (
    <span
      {...(dataAttr ? { "data-am-icon": dataAttr } : {})}
      style={{
        position: "relative",
        width: 42,
        height: 42,
        borderRadius: "50%",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--ink)",
        transition: "background 0.18s ease",
      }}
      className="am-icon-btn"
    >
      {children}
      {count && count > 0 ? (
        <span
          style={{ position: "absolute", top: -2, right: -2 }}
          aria-live="polite"
          key={count}
          className="am-badge-pop"
        >
          <Badge>{count > 99 ? "99+" : count}</Badge>
        </span>
      ) : null}
    </span>
  );

  if (to) {
    return (
      <Link to={to} aria-label={label}>
        {inner}
      </Link>
    );
  }
  return (
    <button
      aria-label={label}
      onClick={onClick}
      style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer" }}
    >
      {inner}
    </button>
  );
}

export function Header() {
  const { cartCount, wishlist, openCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shopRef = useRef<HTMLDivElement | null>(null);

  const count = cartCount();
  const wishCount = wishlist.size;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close shop dropdown on outside click
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!shopRef.current) return;
      if (!shopRef.current.contains(e.target as Node)) setShopOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // Lock body scroll when drawer open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  return (
    <>
      <header
        className={"am-header" + (scrolled ? " am-header--scrolled" : "")}
        style={{
          position: "sticky",
          top: 0,
          zIndex: 60,
          height: 74,
          background: "rgba(251,244,230,0.9)",
          backdropFilter: "saturate(140%) blur(10px)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div
          style={{
            maxWidth: "var(--maxw)",
            height: "100%",
            margin: "0 auto",
            padding: "0 var(--pad)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          {/* Left: hamburger (mobile) + brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              aria-label="Open menu"
              onClick={() => setDrawerOpen(true)}
              className="am-hamburger"
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: 8,
                display: "none",
                alignItems: "center",
                color: "var(--ink)",
              }}
            >
              <Menu size={22} />
            </button>

            <Link
              to="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <img
                src="/1.png"
                alt="Annapoorna Mithai - Love of Taste"
                style={{
                  height: 42,
                  width: "auto",
                  objectFit: "contain",
                  display: "block",
                }}
              />
            </Link>
          </div>

          {/* Center: nav */}
          <nav className="am-nav" style={{ display: "flex", alignItems: "center", gap: 28 }}>
            {NAV.map((n) =>
              n.label === "Shop" ? (
                <div
                  key={n.label}
                  ref={shopRef}
                  style={{ position: "relative" }}
                  onMouseEnter={() => setShopOpen(true)}
                  onMouseLeave={() => setShopOpen(false)}
                >
                  <Link
                    to={n.to}
                    className="am-nav-link"
                    activeProps={{ className: "am-nav-link is-active" }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 14.5,
                      fontWeight: 500,
                    }}
                  >
                    {n.label}
                    <ChevronDown size={14} />
                  </Link>
                  {shopOpen && (
                    <div
                      style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        marginTop: 8,
                        minWidth: 200,
                        background: "var(--white)",
                        border: "1px solid var(--line)",
                        borderRadius: "var(--r)",
                        boxShadow: "var(--shadow)",
                        padding: 8,
                        zIndex: 70,
                      }}
                    >
                      {SHOP_LINKS.map((s) => (
                        <div key={s.to}>
                          {s.divider && (
                            <div
                              style={{ height: 1, background: "var(--line)", margin: "6px 4px" }}
                            />
                          )}
                          <Link
                            to={s.to}
                            className="am-dropdown-link"
                            style={{
                              display: "block",
                              padding: "10px 12px",
                              fontSize: 14,
                              borderRadius: 8,
                              color: "var(--ink)",
                              background: s.highlight ? "var(--rosewater, #FBEEEC)" : "transparent",
                              fontWeight: s.highlight ? 600 : 400,
                            }}
                            onClick={() => setShopOpen(false)}
                          >
                            {s.icon ? `${s.icon} ` : ""}
                            {s.label}
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={n.label}
                  to={n.to}
                  className="am-nav-link"
                  activeProps={{ className: "am-nav-link is-active" }}
                  style={{ fontSize: 14.5, fontWeight: 500 }}
                >
                  {n.label}
                </Link>
              ),
            )}
          </nav>

          {/* Right: actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <IconButton label="Search">
              <Search size={20} />
            </IconButton>
            <IconButton
              label={isAuthenticated ? "My account" : "Sign in"}
              to={isAuthenticated ? "/account" : "/auth"}
            >
              <User size={20} />
            </IconButton>
            <IconButton label="Wishlist" to="/wishlist" count={wishCount}>
              <Heart size={20} />
            </IconButton>
            <IconButton
              label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
              onClick={openCart}
              count={count}
              dataAttr="cart"
            >
              <ShoppingBag size={20} />
            </IconButton>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <div
        aria-hidden={!drawerOpen}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 80,
          pointerEvents: drawerOpen ? "auto" : "none",
        }}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(20,10,5,0.45)",
            opacity: drawerOpen ? 1 : 0,
            transition: "opacity 0.32s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
        <aside
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            height: "100%",
            width: "min(320px, 92vw)",
            background: "var(--mawa)",
            transform: drawerOpen ? "translateX(0)" : "translateX(100%)",
            transition: "transform 0.32s cubic-bezier(0.4,0,0.2,1)",
            display: "flex",
            flexDirection: "column",
            boxShadow: "-20px 0 40px -20px rgba(0,0,0,0.3)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "18px 20px",
              borderBottom: "1px solid var(--line)",
            }}
          >
            <span style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: 17 }}>
              Menu
            </span>
            <button
              aria-label="Close menu"
              onClick={() => setDrawerOpen(false)}
              style={{
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: 6,
                color: "var(--ink)",
              }}
            >
              <X size={20} />
            </button>
          </div>

          <div style={{ padding: 16 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: 999,
                padding: "10px 14px",
              }}
            >
              <Search size={16} />
              <input
                placeholder="Search sweets, savouries…"
                style={{
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontFamily: "inherit",
                  fontSize: 14,
                  width: "100%",
                  color: "var(--ink)",
                }}
              />
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", padding: "0 8px" }}>
            {NAV.map((n) => (
              <Link
                key={n.label}
                to={n.to}
                onClick={() => setDrawerOpen(false)}
                style={{
                  padding: "14px 14px",
                  fontSize: 16,
                  fontWeight: 500,
                  borderRadius: 10,
                  color: "var(--ink)",
                }}
                className="am-drawer-link"
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/wishlist"
              onClick={() => setDrawerOpen(false)}
              style={{ padding: "14px 14px", fontSize: 16, fontWeight: 500, color: "var(--ink)" }}
              className="am-drawer-link"
            >
              Wishlist
            </Link>
          </nav>
        </aside>
      </div>

      <style>{`
        .am-icon-btn:hover { background: var(--mawa-2); }
        .am-nav-link {
          position: relative;
          color: var(--ink);
          padding: 6px 2px;
        }
        .am-nav-link::after {
          content: "";
          position: absolute;
          left: 0; right: 0; bottom: -2px;
          height: 2px;
          background: var(--kumkum);
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.25s ease;
        }
        .am-nav-link:hover::after,
        .am-nav-link.is-active::after { transform: scaleX(1); }
        .am-dropdown-link:hover { background: var(--mawa); color: var(--kumkum); }
        .am-drawer-link:hover { background: var(--mawa-2); }
        @media (max-width: 768px) {
          .am-nav { display: none !important; }
          .am-hamburger { display: inline-flex !important; }
        }
      `}</style>
    </>
  );
}

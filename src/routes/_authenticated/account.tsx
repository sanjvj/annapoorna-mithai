import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  User,
  MapPin,
  Package,
  Heart,
  Bell,
  LogOut,
  LayoutDashboard,
  Sparkles,
  Award,
  Cookie,
  BellRing,
  Users,
  CalendarHeart,
  Gift,
} from "lucide-react";
import { signOut } from "@/hooks/useAuth";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [{ title: "My account — Annapoorna Mithai" }, { name: "robots", content: "noindex" }],
  }),
  component: AccountLayout,
});

const ITEMS = [
  { to: "/account", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/account/profile", label: "Profile", icon: User },
  { to: "/account/taste", label: "Taste profile", icon: Cookie },
  { to: "/account/addresses", label: "Addresses", icon: MapPin },
  { to: "/account/recipients", label: "Gift recipients", icon: Users },
  { to: "/account/orders", label: "Orders", icon: Package },
  { to: "/account/wishlist", label: "Wishlist", icon: Heart },
  { to: "/account/gifting", label: "Gifting calendar", icon: CalendarHeart },
  { to: "/account/reminders", label: "Reorder reminders", icon: BellRing },

  { to: "/account/referrals", label: "Refer & earn", icon: Gift },
  { to: "/account/rewards", label: "Rewards", icon: Sparkles },
  { to: "/account/badges", label: "Badges", icon: Award },
  { to: "/account/preferences", label: "Preferences", icon: Bell },
];

function AccountLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/", replace: true });
  }

  return (
    <>
      <Header />
      <main style={{ background: "var(--mawa)", minHeight: "calc(100vh - 74px)" }}>
        <div style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: "32px var(--pad) 64px" }}>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 32,
              fontWeight: 700,
              color: "var(--ink)",
              marginBottom: 24,
            }}
          >
            My account
          </h1>
          <div
            style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 24 }}
            className="am-account-grid"
          >
            <aside
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r)",
                padding: 12,
                height: "fit-content",
              }}
            >
              <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {ITEMS.map((it) => {
                  const active = it.exact ? pathname === it.to : pathname.startsWith(it.to);
                  const Icon = it.icon;
                  return (
                    <Link
                      key={it.to}
                      to={it.to}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "10px 12px",
                        borderRadius: 10,
                        fontSize: 14,
                        fontWeight: 500,
                        color: active ? "var(--white)" : "var(--ink)",
                        background: active ? "var(--kumkum)" : "transparent",
                      }}
                    >
                      <Icon size={16} /> {it.label}
                    </Link>
                  );
                })}
                <button
                  onClick={handleSignOut}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 10,
                    fontSize: 14,
                    fontWeight: 500,
                    color: "var(--ink)",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    marginTop: 8,
                    borderTop: "1px solid var(--line)",
                  }}
                >
                  <LogOut size={16} /> Sign out
                </button>
              </nav>
            </aside>
            <section>
              <Outlet />
            </section>
          </div>
        </div>
      </main>
      <Footer />
      <style>{`
        @media (max-width: 768px) {
          .am-account-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </>
  );
}

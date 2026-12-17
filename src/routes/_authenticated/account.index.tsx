import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import {
  MapPin,
  Package,
  Heart,
  User as UserIcon,
  Sparkles,
  Award,
  Cookie,
  BellRing,
  Gift,
  CalendarHeart,
  Users,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { getMyLoyalty } from "@/lib/loyalty.functions";
import { getTasteProfile, listFestivals } from "@/lib/personalization.functions";

export const Route = createFileRoute("/_authenticated/account/")({
  component: Dashboard,
});

const TIER_LABEL: Record<string, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
  platinum: "Platinum",
};

function Dashboard() {
  const { wishlist } = useCart();
  const [name, setName] = useState<string>("there");
  const [addressCount, setAddressCount] = useState(0);
  const loyaltyFn = useServerFn(getMyLoyalty);
  const tasteFn = useServerFn(getTasteProfile);
  const festivalsFn = useServerFn(listFestivals);
  const { data: loyalty } = useQuery({ queryKey: ["loyalty"], queryFn: () => loyaltyFn() });
  const { data: taste } = useQuery({ queryKey: ["taste-profile"], queryFn: () => tasteFn() });
  const { data: festivals } = useQuery({
    queryKey: ["festivals"],
    queryFn: () => festivalsFn(),
    staleTime: 60 * 60 * 1000,
  });

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data: p } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", u.user!.id)
        .maybeSingle();
      if (p?.full_name) setName(p.full_name.split(" ")[0]);
      else if (u.user?.email) setName(u.user.email.split("@")[0]);
      const { count } = await supabase
        .from("addresses")
        .select("id", { count: "exact", head: true });
      setAddressCount(count ?? 0);
    })();
  }, []);

  const earnedBadges = loyalty?.badges.filter((b) => b.earned_at).length ?? 0;

  return (
    <div>
      <div
        style={card({
          background: "linear-gradient(135deg, var(--kumkum), #C13030)",
          color: "var(--white)",
          border: "none",
        })}
      >
        <p
          style={{
            fontSize: 13,
            opacity: 0.8,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
          }}
        >
          Welcome back
        </p>
        <h2
          style={{ fontFamily: "var(--font-serif)", fontSize: 28, fontWeight: 700, marginTop: 4 }}
        >
          Hi {name} 👋
        </h2>
        {loyalty ? (
          <p style={{ marginTop: 8, fontSize: 14, opacity: 0.95 }}>
            You have <strong>{loyalty.account.points_balance} Mithai Points</strong> ·{" "}
            {TIER_LABEL[loyalty.account.tier]} tier
          </p>
        ) : (
          <p style={{ marginTop: 8, fontSize: 14, opacity: 0.9 }}>
            Manage your profile, orders, and rewards in one place.
          </p>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginTop: 20,
        }}
      >
        <Tile
          to="/account/profile"
          icon={<UserIcon size={20} />}
          title="Profile"
          desc="Name, phone, birthday & anniversary"
        />
        <Tile
          to="/account/taste"
          icon={<Cookie size={20} />}
          title="Taste profile"
          desc={taste?.completed_at ? "Personalized · update anytime" : "Set up · earn 75 points"}
        />
        <Tile
          to="/account/addresses"
          icon={<MapPin size={20} />}
          title="Addresses"
          desc={addressCount === 0 ? "Add your first delivery address" : `${addressCount} saved`}
        />
        <Tile
          to="/account/orders"
          icon={<Package size={20} />}
          title="Orders"
          desc="Track and reorder past purchases"
        />
        <Tile
          to="/account/wishlist"
          icon={<Heart size={20} />}
          title="Wishlist"
          desc={wishlist.size === 0 ? "Save items for later" : `${wishlist.size} items saved`}
        />
        <Tile
          to="/account/reminders"
          icon={<BellRing size={20} />}
          title="Reorder reminders"
          desc="Never run out of favourites"
        />

        <Tile
          to="/account/referrals"
          icon={<Gift size={20} />}
          title="Refer & earn"
          desc="250 pts per friend · they get 100"
        />
        <Tile
          to="/account/gifting"
          icon={<CalendarHeart size={20} />}
          title="Gifting calendar"
          desc="Birthdays, anniversaries, festivals"
        />
        <Tile
          to="/account/recipients"
          icon={<Users size={20} />}
          title="Gift recipients"
          desc="Save addresses for family & friends"
        />
        <Tile
          to="/account/rewards"
          icon={<Sparkles size={20} />}
          title="Rewards"
          desc={
            loyalty
              ? `${loyalty.account.points_balance} pts · ${TIER_LABEL[loyalty.account.tier]}`
              : "Earn points on every order"
          }
        />
        <Tile
          to="/account/badges"
          icon={<Award size={20} />}
          title="Badges"
          desc={
            loyalty ? `${earnedBadges} of ${loyalty.badges.length} earned` : "Unlock achievements"
          }
        />
      </div>

      {festivals && festivals.length > 0 && (
        <div style={{ ...card(), marginTop: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)", marginBottom: 12 }}>
            Festivals coming up
          </h3>
          <div style={{ display: "grid", gap: 10 }}>
            {festivals.slice(0, 3).map((f) => {
              const days = Math.max(
                0,
                Math.ceil((new Date(f.date).getTime() - Date.now()) / (24 * 60 * 60 * 1000)),
              );
              return (
                <div
                  key={f.code}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: 12,
                    border: "1px solid var(--line)",
                    borderRadius: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--ink)" }}>{f.name}</div>
                    <div style={{ fontSize: 12.5, color: "var(--ink-2)" }}>
                      {new Date(f.date).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "var(--kumkum)",
                      alignSelf: "center",
                    }}
                  >
                    {days === 0 ? "Today" : `in ${days}d`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function card(extra: React.CSSProperties = {}): React.CSSProperties {
  return {
    background: "var(--white)",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    padding: 24,
    ...extra,
  };
}

function Tile({
  to,
  icon,
  title,
  desc,
}: {
  to: string;
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <Link
      to={to}
      style={{
        ...card(),
        display: "block",
        textDecoration: "none",
        color: "inherit",
        transition: "transform 0.18s ease, box-shadow 0.18s ease",
      }}
      className="am-tile"
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--kumkum)" }}>
        {icon}
        <span style={{ fontWeight: 600, color: "var(--ink)" }}>{title}</span>
      </div>
      <p style={{ marginTop: 6, fontSize: 13, color: "var(--ink-2)" }}>{desc}</p>
    </Link>
  );
}

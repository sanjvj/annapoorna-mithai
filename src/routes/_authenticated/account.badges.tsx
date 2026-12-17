import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Cookie, Candy, Sparkles, Gift, Star, MessageSquare, Users, Award } from "lucide-react";
import type { ComponentType } from "react";
import { getMyLoyalty } from "@/lib/loyalty.functions";

export const Route = createFileRoute("/_authenticated/account/badges")({
  component: BadgesPage,
});

const ICONS: Record<string, ComponentType<{ size?: number; color?: string }>> = {
  cookie: Cookie,
  candy: Candy,
  sparkles: Sparkles,
  gift: Gift,
  star: Star,
  "message-square": MessageSquare,
  users: Users,
};

function BadgesPage() {
  const loyaltyFn = useServerFn(getMyLoyalty);
  const { data, isLoading } = useQuery({ queryKey: ["loyalty"], queryFn: () => loyaltyFn() });

  if (isLoading || !data) return <div style={card()}>Loading…</div>;

  const earned = data.badges.filter((b) => b.earned_at);
  const locked = data.badges.filter((b) => !b.earned_at);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={card()}>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 22,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          Badges
        </h2>
        <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4 }}>
          {earned.length} of {data.badges.length} earned
        </p>
      </div>

      {earned.length > 0 && (
        <Section title="Earned">
          {earned.map((b) => (
            <BadgeCard key={b.code} badge={b} earned />
          ))}
        </Section>
      )}
      {locked.length > 0 && (
        <Section title="Locked">
          {locked.map((b) => (
            <BadgeCard key={b.code} badge={b} earned={false} />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 18,
          fontWeight: 700,
          color: "var(--ink)",
          marginBottom: 12,
        }}
      >
        {title}
      </h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 12,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function BadgeCard({
  badge,
  earned,
}: {
  badge: {
    code: string;
    name: string;
    description: string;
    icon: string;
    earned_at: string | null;
  };
  earned: boolean;
}) {
  const Icon = ICONS[badge.icon] ?? Award;
  return (
    <div style={{ ...card({ padding: 16, opacity: earned ? 1 : 0.55 }), textAlign: "center" }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 999,
          background: earned ? "var(--saffron)" : "var(--mawa)",
          color: earned ? "var(--white)" : "var(--ink-2)",
          display: "grid",
          placeItems: "center",
          margin: "0 auto",
        }}
      >
        <Icon size={26} />
      </div>
      <p
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 16,
          fontWeight: 700,
          color: "var(--ink)",
          marginTop: 10,
        }}
      >
        {badge.name}
      </p>
      <p style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 4 }}>{badge.description}</p>
      {earned && badge.earned_at && (
        <p style={{ fontSize: 11, color: "var(--ink-2)", marginTop: 6 }}>
          Earned {new Date(badge.earned_at).toLocaleDateString()}
        </p>
      )}
    </div>
  );
}

function card(extra: React.CSSProperties = {}): React.CSSProperties {
  return {
    background: "var(--white)",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    padding: 20,
    ...extra,
  };
}

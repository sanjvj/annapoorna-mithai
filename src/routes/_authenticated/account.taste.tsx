import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  getTasteProfile,
  updateTasteProfile,
  type TasteProfile,
} from "@/lib/personalization.functions";

export const Route = createFileRoute("/_authenticated/account/taste")({
  component: TastePage,
});

const REGIONS = ["South Indian", "Bengali", "Rajasthani", "Punjabi", "Gujarati", "Maharashtrian"];
const CATEGORIES = [
  { value: "sweets", label: "Mithai" },
  { value: "savouries", label: "Namkeen" },
  { value: "healthy", label: "Healthy Bites" },
  { value: "gifts", label: "Gift Boxes" },
];
const DIETARY = ["vegetarian", "vegan", "jain", "gluten_free", "sugar_free"];
const ALLERGENS = ["nuts", "dairy", "gluten", "soy", "sesame"];

const LABEL: Record<string, string> = {
  vegetarian: "Vegetarian",
  vegan: "Vegan",
  jain: "Jain",
  gluten_free: "Gluten-free",
  sugar_free: "Sugar-free",
  nuts: "Nuts",
  dairy: "Dairy",
  gluten: "Gluten",
  soy: "Soy",
  sesame: "Sesame",
};

function TastePage() {
  const navigate = useNavigate();
  const getFn = useServerFn(getTasteProfile);
  const updateFn = useServerFn(updateTasteProfile);
  const { data, refetch } = useQuery({ queryKey: ["taste-profile"], queryFn: () => getFn() });

  const [tp, setTp] = useState<TasteProfile>({
    sweetness: 3,
    spice: 3,
    favorite_regions: [],
    favorite_categories: [],
  });
  const [diet, setDiet] = useState<string[]>([]);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    if (data.taste_profile) setTp(data.taste_profile);
    setDiet(data.dietary_flags ?? []);
    setAllergens(data.allergens ?? []);
  }, [data]);

  const toggle = (arr: string[], v: string) =>
    arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

  async function handleSave() {
    setSaving(true);
    setMsg(null);
    try {
      const res = await updateFn({ data: { taste_profile: tp, dietary_flags: diet, allergens } });
      setMsg(
        res.points_awarded ? `Saved! 🎉 You earned ${res.points_awarded} Mithai Points.` : "Saved!",
      );
      await refetch();
    } catch (e: any) {
      setMsg(`Error: ${e?.message ?? "Could not save"}`);
    }
    setSaving(false);
  }

  return (
    <div style={card()}>
      <h2
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 24,
          fontWeight: 700,
          color: "var(--ink)",
        }}
      >
        Taste profile
      </h2>
      <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4, marginBottom: 22 }}>
        Tell us what you love and we'll personalize recommendations. Complete it once to earn 75
        Mithai Points.
      </p>

      <Section label="How sweet do you like it?">
        <Slider
          value={tp.sweetness}
          onChange={(v) => setTp({ ...tp, sweetness: v })}
          minLabel="Mild"
          maxLabel="Extra sweet"
        />
      </Section>

      <Section label="Spice tolerance">
        <Slider
          value={tp.spice}
          onChange={(v) => setTp({ ...tp, spice: v })}
          minLabel="No spice"
          maxLabel="Fiery"
        />
      </Section>

      <Section label="Favourite regional styles">
        <Chips
          options={REGIONS.map((r) => ({ value: r, label: r }))}
          selected={tp.favorite_regions}
          onToggle={(v) => setTp({ ...tp, favorite_regions: toggle(tp.favorite_regions, v) })}
        />
      </Section>

      <Section label="Favourite categories">
        <Chips
          options={CATEGORIES}
          selected={tp.favorite_categories}
          onToggle={(v) => setTp({ ...tp, favorite_categories: toggle(tp.favorite_categories, v) })}
        />
      </Section>

      <Section label="Dietary preferences">
        <Chips
          options={DIETARY.map((d) => ({ value: d, label: LABEL[d] }))}
          selected={diet}
          onToggle={(v) => setDiet(toggle(diet, v))}
        />
      </Section>

      <Section label="Allergens to avoid">
        <Chips
          options={ALLERGENS.map((a) => ({ value: a, label: LABEL[a] }))}
          selected={allergens}
          onToggle={(v) => setAllergens(toggle(allergens, v))}
        />
        <p style={{ fontSize: 12, color: "var(--ink-2)", marginTop: 8 }}>
          We'll flag products on the product page that may contain these.
        </p>
      </Section>

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 8 }}>
        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            padding: "12px 22px",
            borderRadius: 999,
            border: "none",
            background: "var(--kumkum)",
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            cursor: saving ? "wait" : "pointer",
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? "Saving…" : data?.completed_at ? "Update profile" : "Save profile"}
        </button>
        <button
          onClick={() => navigate({ to: "/account" })}
          style={{
            padding: "12px 22px",
            borderRadius: 999,
            border: "1px solid var(--line)",
            background: "var(--white)",
            color: "var(--ink)",
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          Back
        </button>
        {msg && (
          <span style={{ fontSize: 13, color: msg.startsWith("Error") ? "#b91c1c" : "#047857" }}>
            {msg}
          </span>
        )}
      </div>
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

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          fontSize: 13,
          fontWeight: 600,
          color: "var(--ink)",
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          marginBottom: 10,
        }}
      >
        {label}
      </div>
      {children}
    </div>
  );
}

function Slider({
  value,
  onChange,
  minLabel,
  maxLabel,
}: {
  value: number;
  onChange: (v: number) => void;
  minLabel: string;
  maxLabel: string;
}) {
  return (
    <div>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", accentColor: "var(--kumkum)" }}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 12,
          color: "var(--ink-2)",
          marginTop: 4,
        }}
      >
        <span>{minLabel}</span>
        <span style={{ fontWeight: 700, color: "var(--ink)" }}>{value}/5</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

function Chips({
  options,
  selected,
  onToggle,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {options.map((o) => {
        const sel = selected.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onToggle(o.value)}
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              border: sel ? "1px solid var(--kumkum)" : "1px solid var(--line)",
              background: sel ? "var(--kumkum)" : "var(--white)",
              color: sel ? "#fff" : "var(--ink)",
              fontWeight: 600,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

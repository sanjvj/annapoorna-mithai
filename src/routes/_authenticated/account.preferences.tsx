import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { updateMarketingConsent } from "@/lib/personalization.functions";

export const Route = createFileRoute("/_authenticated/account/preferences")({
  component: PrefsPage,
});

function PrefsPage() {
  const [prefs, setPrefs] = useState({
    marketing_email: true,
    marketing_sms: false,
    marketing_whatsapp: false,
  });
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const consentFn = useServerFn(updateMarketingConsent);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const { data } = await (supabase.from("profiles") as any)
        .select("marketing_email, marketing_sms, marketing_whatsapp, marketing_consent")
        .eq("id", u.user!.id)
        .maybeSingle();
      if (data) {
        setPrefs({
          marketing_email: data.marketing_email,
          marketing_sms: data.marketing_sms,
          marketing_whatsapp: data.marketing_whatsapp,
        });
        setConsent(!!data.marketing_consent);
      }
      setLoading(false);
    })();
  }, []);

  async function toggle(key: keyof typeof prefs, value: boolean) {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    setMsg(null);
    const { data: u } = await supabase.auth.getUser();
    const patch: Partial<typeof prefs> = { [key]: value };
    await supabase.from("profiles").update(patch).eq("id", u.user!.id);
    setMsg("Saved");
  }

  async function toggleConsent(v: boolean) {
    setConsent(v);
    setMsg(null);
    try {
      await consentFn({ data: { consent: v } });
      setMsg("Saved");
    } catch (e: any) {
      setMsg(`Error: ${e?.message ?? "Could not save"}`);
    }
  }

  if (loading)
    return (
      <Card>
        <p>Loading…</p>
      </Card>
    );

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Card>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 22,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          Notifications
        </h2>
        <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4, marginBottom: 18 }}>
          Choose how you want to hear about new launches, festival drops and offers. Order updates
          are always sent.
        </p>
        <div style={{ display: "grid", gap: 12 }}>
          <Row
            label="Email"
            desc="New launches, recipes, festival drops"
            checked={prefs.marketing_email}
            onChange={(v) => toggle("marketing_email", v)}
          />
          <Row
            label="SMS"
            desc="Time-sensitive offers and reminders"
            checked={prefs.marketing_sms}
            onChange={(v) => toggle("marketing_sms", v)}
          />
          <Row
            label="WhatsApp"
            desc="Order tips and personal recommendations"
            checked={prefs.marketing_whatsapp}
            onChange={(v) => toggle("marketing_whatsapp", v)}
          />
        </div>
      </Card>

      <Card>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 22,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          Marketing consent
        </h2>
        <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4, marginBottom: 18 }}>
          Per India's Digital Personal Data Protection Act, we ask for clear consent before sending
          marketing communications. You can withdraw consent at any time.
        </p>
        <Row
          label="I consent to marketing communications"
          desc="Festival drops, personalized recommendations and offers"
          checked={consent}
          onChange={toggleConsent}
        />
      </Card>

      {msg && (
        <p style={{ fontSize: 13, color: msg.startsWith("Error") ? "#b91c1c" : "#047857" }}>
          {msg}
        </p>
      )}
    </div>
  );
}

function Row({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 16,
        padding: 14,
        border: "1px solid var(--line)",
        borderRadius: 12,
        cursor: "pointer",
      }}
    >
      <span>
        <span style={{ display: "block", fontWeight: 600, color: "var(--ink)" }}>{label}</span>
        <span style={{ display: "block", fontSize: 13, color: "var(--ink-2)", marginTop: 2 }}>
          {desc}
        </span>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 20, height: 20 }}
      />
    </label>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r)",
        padding: 24,
      }}
    >
      {children}
    </div>
  );
}

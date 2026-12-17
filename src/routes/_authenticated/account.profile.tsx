import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

export const Route = createFileRoute("/_authenticated/account/profile")({
  component: ProfilePage,
});

const schema = z.object({
  full_name: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  date_of_birth: z.string().optional().or(z.literal("")),
  anniversary: z.string().optional().or(z.literal("")),
  gst_number: z.string().trim().max(20).optional().or(z.literal("")),
  gst_company_name: z.string().trim().max(160).optional().or(z.literal("")),
});

type Form = z.infer<typeof schema>;

function ProfilePage() {
  const [form, setForm] = useState<Form>({
    full_name: "",
    phone: "",
    date_of_birth: "",
    anniversary: "",
    gst_number: "",
    gst_company_name: "",
  });
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      setEmail(u.user?.email ?? "");
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", u.user!.id)
        .maybeSingle();
      if (data)
        setForm({
          full_name: data.full_name ?? "",
          phone: data.phone ?? "",
          date_of_birth: data.date_of_birth ?? "",
          anniversary: data.anniversary ?? "",
          gst_number: data.gst_number ?? "",
          gst_company_name: data.gst_company_name ?? "",
        });
      setLoading(false);
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setSaving(true);
    try {
      const parsed = schema.parse(form);
      const { data: u } = await supabase.auth.getUser();
      const payload = {
        id: u.user!.id,
        full_name: parsed.full_name || null,
        phone: parsed.phone || null,
        date_of_birth: parsed.date_of_birth || null,
        anniversary: parsed.anniversary || null,
        gst_number: parsed.gst_number || null,
        gst_company_name: parsed.gst_company_name || null,
      };
      const { error } = await supabase.from("profiles").upsert(payload, { onConflict: "id" });
      if (error) throw error;
      setMsg("Saved");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <Card>
        <p>Loading…</p>
      </Card>
    );

  return (
    <Card>
      <h2 style={h2}>Personal details</h2>
      <p style={{ fontSize: 13, color: "var(--ink-2)", marginBottom: 18 }}>
        We use your birthday and anniversary to send you treats and reminders.
      </p>
      <form onSubmit={save} style={{ display: "grid", gap: 14 }}>
        <Field label="Email">
          <input value={email} disabled className="am-i" />
        </Field>
        <Field label="Full name">
          <input
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            maxLength={120}
            className="am-i"
          />
        </Field>
        <div style={twoCol}>
          <Field label="Phone">
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              maxLength={20}
              className="am-i"
              placeholder="+91 9600200484"
            />
          </Field>
          <Field label="Date of birth">
            <input
              type="date"
              value={form.date_of_birth}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
              className="am-i"
            />
          </Field>
        </div>
        <Field label="Anniversary">
          <input
            type="date"
            value={form.anniversary}
            onChange={(e) => setForm({ ...form, anniversary: e.target.value })}
            className="am-i"
          />
        </Field>

        <details style={{ marginTop: 8 }}>
          <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--ink)" }}>
            GST details (for corporate gifting)
          </summary>
          <div style={{ display: "grid", gap: 14, marginTop: 12 }}>
            <Field label="GST number">
              <input
                value={form.gst_number}
                onChange={(e) => setForm({ ...form, gst_number: e.target.value })}
                maxLength={20}
                className="am-i"
              />
            </Field>
            <Field label="Company name">
              <input
                value={form.gst_company_name}
                onChange={(e) => setForm({ ...form, gst_company_name: e.target.value })}
                maxLength={160}
                className="am-i"
              />
            </Field>
          </div>
        </details>

        {err && <p style={{ color: "#b91c1c", fontSize: 13 }}>{err}</p>}
        {msg && <p style={{ color: "#047857", fontSize: 13 }}>{msg}</p>}

        <div>
          <button type="submit" disabled={saving} style={btn}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
      <style>{`
        .am-i { width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--white); font-family:inherit; font-size:14px; color:var(--ink); }
        .am-i:focus { outline:none; border-color:var(--kumkum); }
        .am-i:disabled { background:var(--mawa); color:var(--ink-2); }
      `}</style>
    </Card>
  );
}

const h2: React.CSSProperties = {
  fontFamily: "var(--font-serif)",
  fontSize: 22,
  fontWeight: 700,
  color: "var(--ink)",
  marginBottom: 4,
};
const btn: React.CSSProperties = {
  padding: "11px 18px",
  borderRadius: 10,
  border: "none",
  background: "var(--kumkum)",
  color: "var(--white)",
  fontWeight: 600,
  cursor: "pointer",
};
const twoCol: React.CSSProperties = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 };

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
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        fontSize: 13,
        color: "var(--ink)",
        fontWeight: 500,
      }}
    >
      {label}
      {children}
    </label>
  );
}

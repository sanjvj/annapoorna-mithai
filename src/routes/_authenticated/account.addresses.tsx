import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2, Pencil, Check } from "lucide-react";
import { z } from "zod";

export const Route = createFileRoute("/_authenticated/account/addresses")({
  component: AddressesPage,
});

interface Address {
  id: string;
  label: string;
  recipient_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
}

const schema = z.object({
  label: z.string().trim().min(1).max(40),
  recipient_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  line1: z.string().trim().min(3).max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().min(4).max(12),
  country: z.string().trim().min(2).max(60),
  is_default: z.boolean(),
});
type Form = z.infer<typeof schema>;
const blank: Form = {
  label: "Home",
  recipient_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  is_default: false,
};

function AddressesPage() {
  const [list, setList] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<Form>(blank);
  const [err, setErr] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function reload() {
    const { data } = await supabase
      .from("addresses")
      .select("*")
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: false });
    setList((data ?? []) as Address[]);
    setLoading(false);
  }
  useEffect(() => {
    reload();
  }, []);

  function startEdit(a: Address) {
    setEditingId(a.id);
    setForm({
      label: a.label,
      recipient_name: a.recipient_name,
      phone: a.phone,
      line1: a.line1,
      line2: a.line2 ?? "",
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      country: a.country,
      is_default: a.is_default,
    });
    setErr(null);
  }
  function startNew() {
    setEditingId("new");
    setForm({ ...blank, is_default: list.length === 0 });
    setErr(null);
  }
  function cancel() {
    setEditingId(null);
    setErr(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSaving(true);
    try {
      const parsed = schema.parse(form);
      const payload = { ...parsed, line2: parsed.line2 || null };
      if (editingId === "new") {
        const { data: u } = await supabase.auth.getUser();
        const { error } = await supabase
          .from("addresses")
          .insert({ ...payload, user_id: u.user!.id });
        if (error) throw error;
      } else if (editingId) {
        const { error } = await supabase.from("addresses").update(payload).eq("id", editingId);
        if (error) throw error;
      }
      setEditingId(null);
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this address?")) return;
    await supabase.from("addresses").delete().eq("id", id);
    await reload();
  }

  async function makeDefault(id: string) {
    await supabase.from("addresses").update({ is_default: true }).eq("id", id);
    await reload();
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
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <h2 style={h2}>Address book</h2>
          {editingId === null && (
            <button onClick={startNew} style={btnPrimary}>
              <Plus size={16} /> Add address
            </button>
          )}
        </div>
        <p style={{ fontSize: 13, color: "var(--ink-2)" }}>
          Saved addresses appear at checkout for faster delivery.
        </p>
      </Card>

      {editingId !== null && (
        <Card>
          <h3 style={{ ...h2, fontSize: 18 }}>
            {editingId === "new" ? "New address" : "Edit address"}
          </h3>
          <form onSubmit={save} style={{ display: "grid", gap: 12, marginTop: 12 }}>
            <div style={twoCol}>
              <Field label="Label">
                <input
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  className="am-i"
                  maxLength={40}
                />
              </Field>
              <Field label="Recipient name">
                <input
                  value={form.recipient_name}
                  onChange={(e) => setForm({ ...form, recipient_name: e.target.value })}
                  className="am-i"
                  maxLength={120}
                />
              </Field>
            </div>
            <Field label="Phone">
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="am-i"
                maxLength={20}
              />
            </Field>
            <Field label="Address line 1">
              <input
                value={form.line1}
                onChange={(e) => setForm({ ...form, line1: e.target.value })}
                className="am-i"
                maxLength={200}
              />
            </Field>
            <Field label="Address line 2 (optional)">
              <input
                value={form.line2}
                onChange={(e) => setForm({ ...form, line2: e.target.value })}
                className="am-i"
                maxLength={200}
              />
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <Field label="City">
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="am-i"
                  maxLength={80}
                />
              </Field>
              <Field label="State">
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="am-i"
                  maxLength={80}
                />
              </Field>
              <Field label="Pincode">
                <input
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="am-i"
                  maxLength={12}
                />
              </Field>
            </div>
            <Field label="Country">
              <input
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="am-i"
                maxLength={60}
              />
            </Field>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}>
              <input
                type="checkbox"
                checked={form.is_default}
                onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
              />{" "}
              Make default
            </label>
            {err && <p style={{ color: "#b91c1c", fontSize: 13 }}>{err}</p>}
            <div style={{ display: "flex", gap: 8 }}>
              <button type="submit" disabled={saving} style={btnPrimary}>
                {saving ? "Saving…" : "Save"}
              </button>
              <button type="button" onClick={cancel} style={btnGhost}>
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {list.length === 0 && editingId === null && (
        <Card>
          <p style={{ color: "var(--ink-2)", fontSize: 14 }}>
            You haven't saved any addresses yet.
          </p>
        </Card>
      )}

      {list.map((a) => (
        <Card key={a.id}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 16,
              alignItems: "flex-start",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ color: "var(--ink)" }}>{a.label}</strong>
                {a.is_default && (
                  <span
                    style={{
                      fontSize: 11,
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: "var(--saffron-tint)",
                      color: "var(--saffron)",
                      fontWeight: 600,
                    }}
                  >
                    DEFAULT
                  </span>
                )}
              </div>
              <p style={{ fontSize: 14, color: "var(--ink)", marginTop: 6 }}>
                {a.recipient_name} · {a.phone}
              </p>
              <p style={{ fontSize: 14, color: "var(--ink-2)", marginTop: 2 }}>
                {a.line1}
                {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode}, {a.country}
              </p>
            </div>
            <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
              {!a.is_default && (
                <button onClick={() => makeDefault(a.id)} style={iconBtn} aria-label="Make default">
                  <Check size={16} />
                </button>
              )}
              <button onClick={() => startEdit(a)} style={iconBtn} aria-label="Edit">
                <Pencil size={16} />
              </button>
              <button onClick={() => remove(a.id)} style={iconBtn} aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </Card>
      ))}

      <style>{`
        .am-i { width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--white); font-family:inherit; font-size:14px; color:var(--ink); }
        .am-i:focus { outline:none; border-color:var(--kumkum); }
      `}</style>
    </div>
  );
}

const h2: React.CSSProperties = {
  fontFamily: "var(--font-serif)",
  fontSize: 22,
  fontWeight: 700,
  color: "var(--ink)",
};
const twoCol: React.CSSProperties = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 };
const btnPrimary: React.CSSProperties = {
  padding: "9px 14px",
  borderRadius: 10,
  border: "none",
  background: "var(--kumkum)",
  color: "var(--white)",
  fontWeight: 600,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  fontSize: 14,
};
const btnGhost: React.CSSProperties = {
  padding: "9px 14px",
  borderRadius: 10,
  border: "1px solid var(--line)",
  background: "var(--white)",
  color: "var(--ink)",
  fontWeight: 500,
  cursor: "pointer",
  fontSize: 14,
};
const iconBtn: React.CSSProperties = {
  width: 34,
  height: 34,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 8,
  border: "1px solid var(--line)",
  background: "var(--white)",
  color: "var(--ink)",
  cursor: "pointer",
};

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r)",
        padding: 20,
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

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Plus, Trash2, Edit2, Users, Star } from "lucide-react";
import {
  listRecipients,
  upsertRecipient,
  deleteRecipient,
  type RecipientDTO,
} from "@/lib/gifting.functions";

export const Route = createFileRoute("/_authenticated/account/recipients")({
  component: RecipientsPage,
});

function RecipientsPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listRecipients);
  const upsertFn = useServerFn(upsertRecipient);
  const deleteFn = useServerFn(deleteRecipient);

  const { data: list = [] } = useQuery({ queryKey: ["recipients"], queryFn: () => listFn() });
  const [editing, setEditing] = useState<Partial<RecipientDTO> | null>(null);

  const saveMutation = useMutation({
    mutationFn: (input: Partial<RecipientDTO>) =>
      upsertFn({
        data: {
          id: input.id,
          label: input.label || undefined,
          full_name: input.full_name!,
          phone: input.phone || undefined,
          address_line1: input.address_line1!,
          address_line2: input.address_line2 || undefined,
          city: input.city!,
          state: input.state!,
          pincode: input.pincode!,
          is_default: input.is_default ?? false,
        },
      }),
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["recipients"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["recipients"] }),
  });

  function startNew() {
    setEditing({
      full_name: "",
      address_line1: "",
      city: "",
      state: "",
      pincode: "",
      is_default: list.length === 0,
    });
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 24,
              fontWeight: 700,
              color: "var(--ink)",
            }}
          >
            Gift recipients
          </h2>
          <p style={{ fontSize: 14, color: "var(--ink-2)", marginTop: 4 }}>
            Save addresses for friends and family so gifting is one-click.
          </p>
        </div>
        {!editing && (
          <button onClick={startNew} style={btnPrimary}>
            <Plus size={14} /> Add recipient
          </button>
        )}
      </div>

      {editing && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate(editing);
          }}
          style={{ ...card(), display: "grid", gap: 12, marginBottom: 16 }}
        >
          <Grid2>
            <Field label="Label (optional)">
              <input
                maxLength={60}
                placeholder="e.g. Mom"
                value={editing.label ?? ""}
                onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                className="am-i"
              />
            </Field>
            <Field label="Full name">
              <input
                required
                maxLength={120}
                value={editing.full_name ?? ""}
                onChange={(e) => setEditing({ ...editing, full_name: e.target.value })}
                className="am-i"
              />
            </Field>
          </Grid2>
          <Field label="Phone">
            <input
              maxLength={20}
              value={editing.phone ?? ""}
              onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
              className="am-i"
            />
          </Field>
          <Field label="Address line 1">
            <input
              required
              maxLength={200}
              value={editing.address_line1 ?? ""}
              onChange={(e) => setEditing({ ...editing, address_line1: e.target.value })}
              className="am-i"
            />
          </Field>
          <Field label="Address line 2">
            <input
              maxLength={200}
              value={editing.address_line2 ?? ""}
              onChange={(e) => setEditing({ ...editing, address_line2: e.target.value })}
              className="am-i"
            />
          </Field>
          <Grid3>
            <Field label="City">
              <input
                required
                maxLength={80}
                value={editing.city ?? ""}
                onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                className="am-i"
              />
            </Field>
            <Field label="State">
              <input
                required
                maxLength={80}
                value={editing.state ?? ""}
                onChange={(e) => setEditing({ ...editing, state: e.target.value })}
                className="am-i"
              />
            </Field>
            <Field label="Pincode">
              <input
                required
                maxLength={12}
                value={editing.pincode ?? ""}
                onChange={(e) => setEditing({ ...editing, pincode: e.target.value })}
                className="am-i"
              />
            </Field>
          </Grid3>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              color: "var(--ink)",
            }}
          >
            <input
              type="checkbox"
              checked={editing.is_default ?? false}
              onChange={(e) => setEditing({ ...editing, is_default: e.target.checked })}
            />{" "}
            Set as default recipient
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" disabled={saveMutation.isPending} style={btnPrimary}>
              {saveMutation.isPending ? "Saving…" : "Save"}
            </button>
            <button type="button" onClick={() => setEditing(null)} style={btnGhost}>
              Cancel
            </button>
          </div>
          <style>{`.am-i{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--white);font-family:inherit;font-size:14px;color:var(--ink);} .am-i:focus{outline:none;border-color:var(--kumkum);}`}</style>
        </form>
      )}

      {list.length === 0 && !editing && (
        <div style={{ ...card(), textAlign: "center", padding: 36, color: "var(--ink-2)" }}>
          <Users size={28} style={{ color: "var(--kumkum)", margin: "0 auto 8px" }} />
          <p>No saved recipients yet.</p>
        </div>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        {list.map((r) => (
          <div
            key={r.id}
            style={{
              ...card(),
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ color: "var(--ink)" }}>{r.full_name}</strong>
                {r.label && (
                  <span style={{ fontSize: 12, color: "var(--ink-2)" }}>· {r.label}</span>
                )}
                {r.is_default && (
                  <span
                    style={{
                      fontSize: 11,
                      color: "var(--kumkum)",
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                    }}
                  >
                    <Star size={11} fill="currentColor" /> Default
                  </span>
                )}
              </div>
              <div style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4, lineHeight: 1.5 }}>
                {r.address_line1}
                {r.address_line2 ? `, ${r.address_line2}` : ""}
                <br />
                {r.city}, {r.state} {r.pincode}
                {r.phone && (
                  <>
                    <br />
                    📞 {r.phone}
                  </>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => setEditing(r)} style={iconBtn} aria-label="Edit">
                <Edit2 size={14} />
              </button>
              <button
                onClick={() => deleteMutation.mutate(r.id)}
                style={iconBtn}
                aria-label="Delete"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function card(extra: React.CSSProperties = {}): React.CSSProperties {
  return {
    background: "var(--white)",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    padding: 18,
    ...extra,
  };
}
function Grid2({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>{children}</div>;
}
function Grid3({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>{children}</div>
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
const btnPrimary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 14px",
  borderRadius: 999,
  background: "var(--kumkum)",
  color: "var(--white)",
  fontWeight: 600,
  fontSize: 13,
  border: "none",
  cursor: "pointer",
};
const btnGhost: React.CSSProperties = {
  padding: "10px 14px",
  borderRadius: 999,
  background: "var(--white)",
  color: "var(--ink)",
  fontWeight: 600,
  fontSize: 13,
  border: "1px solid var(--line)",
  cursor: "pointer",
};
const iconBtn: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
  background: "var(--mawa)",
  border: "1px solid var(--line)",
  color: "var(--ink)",
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

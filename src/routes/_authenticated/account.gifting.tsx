import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarHeart, Plus, Trash2, Edit2 } from "lucide-react";
import {
  listOccasions,
  upsertOccasion,
  deleteOccasion,
  type OccasionDTO,
} from "@/lib/gifting.functions";

export const Route = createFileRoute("/_authenticated/account/gifting")({
  component: GiftingPage,
});

const OCCASIONS = ["Birthday", "Anniversary", "Festival", "Wedding", "Housewarming", "Other"];

function GiftingPage() {
  const qc = useQueryClient();
  const listFn = useServerFn(listOccasions);
  const upsertFn = useServerFn(upsertOccasion);
  const deleteFn = useServerFn(deleteOccasion);

  const { data: list = [] } = useQuery({ queryKey: ["occasions"], queryFn: () => listFn() });
  const [editing, setEditing] = useState<Partial<OccasionDTO> | null>(null);

  const saveMutation = useMutation({
    mutationFn: (input: Partial<OccasionDTO>) =>
      upsertFn({
        data: {
          id: input.id,
          recipient_name: input.recipient_name!,
          relationship: input.relationship || undefined,
          occasion: input.occasion!,
          event_date: input.event_date!,
          notes: input.notes || undefined,
          remind_days_before: input.remind_days_before ?? 7,
          is_active: input.is_active ?? true,
        },
      }),
    onSuccess: () => {
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["occasions"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["occasions"] }),
  });

  function startNew() {
    setEditing({
      recipient_name: "",
      occasion: "Birthday",
      event_date: "",
      remind_days_before: 7,
      is_active: true,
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
            Gifting calendar
          </h2>
          <p style={{ fontSize: 14, color: "var(--ink-2)", marginTop: 4 }}>
            Never miss a birthday, anniversary or festival again.
          </p>
        </div>
        {!editing && (
          <button onClick={startNew} style={btnPrimary}>
            <Plus size={14} /> Add occasion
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
            <Field label="Recipient name">
              <input
                required
                maxLength={120}
                value={editing.recipient_name ?? ""}
                onChange={(e) => setEditing({ ...editing, recipient_name: e.target.value })}
                className="am-i"
              />
            </Field>
            <Field label="Relationship">
              <input
                maxLength={60}
                placeholder="e.g. Mom, Friend, Colleague"
                value={editing.relationship ?? ""}
                onChange={(e) => setEditing({ ...editing, relationship: e.target.value })}
                className="am-i"
              />
            </Field>
          </Grid2>
          <Grid2>
            <Field label="Occasion">
              <select
                value={editing.occasion ?? "Birthday"}
                onChange={(e) => setEditing({ ...editing, occasion: e.target.value })}
                className="am-i"
              >
                {OCCASIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </Field>
            <Field label="Event date">
              <input
                type="date"
                required
                value={editing.event_date ?? ""}
                onChange={(e) => setEditing({ ...editing, event_date: e.target.value })}
                className="am-i"
              />
            </Field>
          </Grid2>
          <Grid2>
            <Field label="Remind me (days before)">
              <select
                value={editing.remind_days_before ?? 7}
                onChange={(e) =>
                  setEditing({ ...editing, remind_days_before: Number(e.target.value) })
                }
                className="am-i"
              >
                {[1, 3, 7, 14, 21, 30].map((n) => (
                  <option key={n} value={n}>
                    {n} days
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Notes">
              <input
                maxLength={500}
                value={editing.notes ?? ""}
                onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                className="am-i"
              />
            </Field>
          </Grid2>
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
          <CalendarHeart size={28} style={{ color: "var(--kumkum)", margin: "0 auto 8px" }} />
          <p>No occasions yet. Add one above to start your gifting calendar.</p>
        </div>
      )}

      <div style={{ display: "grid", gap: 10 }}>
        {list.map((o) => {
          const days = Math.ceil(
            (new Date(o.event_date).getTime() - Date.now()) / (24 * 60 * 60 * 1000),
          );
          return (
            <div
              key={o.id}
              style={{
                ...card(),
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontWeight: 600, color: "var(--ink)" }}>
                  {o.recipient_name}{" "}
                  <span style={{ color: "var(--ink-2)", fontWeight: 400 }}>
                    · {o.occasion}
                    {o.relationship ? ` · ${o.relationship}` : ""}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 2 }}>
                  {new Date(o.event_date).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  {days >= 0 ? (
                    <span style={{ color: "var(--kumkum)", fontWeight: 600, marginLeft: 8 }}>
                      · {days === 0 ? "Today" : `in ${days}d`}
                    </span>
                  ) : (
                    <span style={{ marginLeft: 8 }}>· passed</span>
                  )}
                </div>
                {o.notes && (
                  <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 6 }}>{o.notes}</p>
                )}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => setEditing(o)} style={iconBtn} aria-label="Edit">
                  <Edit2 size={14} />
                </button>
                <button
                  onClick={() => deleteMutation.mutate(o.id)}
                  style={iconBtn}
                  aria-label="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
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

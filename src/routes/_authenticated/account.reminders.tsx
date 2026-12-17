import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Trash2, Bell } from "lucide-react";
import {
  listReorderReminders,
  upsertReorderReminder,
  deleteReorderReminder,
} from "@/lib/personalization.functions";
import { useProducts } from "@/hooks/useProducts";

export const Route = createFileRoute("/_authenticated/account/reminders")({
  component: RemindersPage,
});

const INTERVALS = [15, 30, 60, 90];

function RemindersPage() {
  const listFn = useServerFn(listReorderReminders);
  const upsertFn = useServerFn(upsertReorderReminder);
  const deleteFn = useServerFn(deleteReorderReminder);
  const { products } = useProducts();
  const { data, refetch, isLoading } = useQuery({
    queryKey: ["reorder-reminders"],
    queryFn: () => listFn(),
  });

  const [productSlug, setProductSlug] = useState("");
  const [days, setDays] = useState(30);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleAdd() {
    if (!productSlug) return;
    setBusy(true);
    setMsg(null);
    const product = products.find((p) => p.slug === productSlug);
    try {
      await upsertFn({
        data: {
          product_handle: productSlug,
          product_title: product?.name ?? null,
          interval_days: days,
        },
      });
      setProductSlug("");
      setMsg("Reminder saved");
      await refetch();
    } catch (e: any) {
      setMsg(`Error: ${e?.message ?? "Could not save"}`);
    }
    setBusy(false);
  }

  async function handleDelete(id: string) {
    await deleteFn({ data: { id } });
    refetch();
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={card()}>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 24,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          Reorder reminders
        </h2>
        <p style={{ fontSize: 13, color: "var(--ink-2)", marginTop: 4, marginBottom: 18 }}>
          Never run out of your favourites. We'll email you when it's time to reorder. (Email
          delivery launches soon — for now this saves your schedule.)
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 140px auto",
            gap: 10,
            alignItems: "end",
          }}
          className="am-reminder-form"
        >
          <div>
            <label style={lbl}>Product</label>
            <select
              value={productSlug}
              onChange={(e) => setProductSlug(e.target.value)}
              style={input}
            >
              <option value="">— pick a product —</option>
              {products.map((p) => (
                <option key={p.id} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={lbl}>Every</label>
            <select value={days} onChange={(e) => setDays(Number(e.target.value))} style={input}>
              {INTERVALS.map((d) => (
                <option key={d} value={d}>
                  {d} days
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleAdd}
            disabled={!productSlug || busy}
            style={{
              padding: "10px 18px",
              borderRadius: 999,
              border: "none",
              background: "var(--kumkum)",
              color: "#fff",
              fontWeight: 700,
              fontSize: 13,
              cursor: !productSlug || busy ? "not-allowed" : "pointer",
              opacity: !productSlug || busy ? 0.6 : 1,
            }}
          >
            {busy ? "Saving…" : "Add reminder"}
          </button>
        </div>
        {msg && (
          <p
            style={{
              marginTop: 10,
              fontSize: 13,
              color: msg.startsWith("Error") ? "#b91c1c" : "#047857",
            }}
          >
            {msg}
          </p>
        )}
      </div>

      <div style={card()}>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)", marginBottom: 12 }}>
          Active reminders
        </h3>
        {isLoading ? (
          <p style={{ fontSize: 13, color: "var(--ink-2)" }}>Loading…</p>
        ) : !data || data.length === 0 ? (
          <p style={{ fontSize: 13, color: "var(--ink-2)" }}>No reminders yet. Add one above.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {data.map((r) => (
              <div
                key={r.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: 14,
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Bell size={18} color="var(--kumkum)" />
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--ink)" }}>
                      {r.product_title ?? r.product_handle}
                    </div>
                    <div style={{ fontSize: 12.5, color: "var(--ink-2)" }}>
                      Every {r.interval_days} days · Next:{" "}
                      {new Date(r.next_remind_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(r.id)}
                  aria-label="Remove"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "var(--ink-2)",
                    cursor: "pointer",
                    padding: 6,
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function card(): React.CSSProperties {
  return {
    background: "var(--white)",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    padding: 24,
  };
}

const lbl: React.CSSProperties = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "var(--ink)",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
  marginBottom: 6,
};
const input: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid var(--line)",
  borderRadius: 10,
  fontSize: 14,
  background: "var(--white)",
  color: "var(--ink)",
};

import type { Recipient } from "@/types/giftRouting";

interface Props {
  recipient: Recipient;
  onEdit: () => void;
  onDelete: () => void;
}

export default function RecipientCard({ recipient, onEdit, onDelete }: Props) {
  const initial = (recipient.name || "?").trim().charAt(0).toUpperCase();
  return (
    <div
      className="am-rc-card"
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r)",
        padding: 16,
        transition: "all 0.2s ease",
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: "50%",
          background: "linear-gradient(135deg, var(--kumkum), var(--saffron))",
          color: "#fff",
          fontFamily: "var(--font-serif)",
          fontSize: 18,
          display: "grid",
          placeItems: "center",
        }}
      >
        {initial}
      </div>
      <div
        style={{
          fontFamily: "var(--font-serif)",
          fontSize: 17,
          color: "var(--ink)",
          marginTop: 10,
        }}
      >
        {recipient.name}
      </div>
      <div style={{ fontSize: 13, color: "var(--ink-soft)", marginTop: 2 }}>
        {recipient.city}, {recipient.state}
      </div>
      <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>{recipient.mobile}</div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        <button
          type="button"
          onClick={onEdit}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            color: "var(--ink-soft)",
            padding: 0,
          }}
        >
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            color: "var(--kumkum)",
            padding: 0,
          }}
        >
          Remove
        </button>
      </div>
      <style>{`
        .am-rc-card:hover { border-color: var(--kumkum); box-shadow: var(--shadow); }
      `}</style>
    </div>
  );
}

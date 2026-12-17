import { useDroppable } from "@dnd-kit/core";
import { X } from "lucide-react";
import type { AssignedItem, Recipient } from "@/types/giftRouting";

interface Props {
  recipient: Recipient;
  assignedItems: AssignedItem[];
  onUnassignItem: (cartItemId: string) => void;
}

export default function RecipientDropZone({ recipient, assignedItems, onUnassignItem }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: recipient.id });
  const subtotal = assignedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const initial = (recipient.name || "?").trim().charAt(0).toUpperCase();

  return (
    <div
      ref={setNodeRef}
      style={{
        background: isOver ? "var(--rosewater)" : "var(--white)",
        border: isOver ? "2px solid var(--kumkum)" : "2px dashed var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 16,
        minHeight: 120,
        transition: "all 0.15s ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--kumkum), var(--saffron))",
            color: "#fff",
            fontFamily: "var(--font-serif)",
            fontSize: 15,
            display: "grid",
            placeItems: "center",
          }}
        >
          {initial}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: "var(--font-serif)", fontSize: 16, color: "var(--ink)" }}>
            {recipient.name}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{recipient.city}</div>
        </div>
      </div>

      {assignedItems.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            fontSize: 13,
            color: "var(--ink-soft)",
            fontStyle: "italic",
            marginTop: 18,
            padding: "12px 0",
          }}
        >
          Drop items here
        </div>
      ) : (
        <>
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column" }}>
            {assignedItems.map((item) => (
              <div
                key={item.cartItemId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 0",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 6,
                    overflow: "hidden",
                    background: "var(--mawa-2)",
                    flexShrink: 0,
                  }}
                >
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt=""
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  )}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "var(--ink)",
                    flex: 1,
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.productName}
                </div>
                <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{item.variantName}</div>
                <button
                  type="button"
                  onClick={() => onUnassignItem(item.cartItemId)}
                  aria-label="Remove"
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--ink-soft)",
                    padding: 2,
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
          <div
            style={{
              fontSize: 14,
              color: "var(--ink)",
              textAlign: "right",
              marginTop: 8,
              borderTop: "1px solid var(--line)",
              paddingTop: 8,
              fontFamily: "var(--font-sans)",
            }}
          >
            Subtotal: ₹{subtotal}
          </div>
        </>
      )}
    </div>
  );
}

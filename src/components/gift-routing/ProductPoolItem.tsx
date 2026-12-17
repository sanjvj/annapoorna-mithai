import { useDraggable } from "@dnd-kit/core";
import { X, GripVertical, UserPlus } from "lucide-react";
import type { AssignedItem, Recipient } from "@/types/giftRouting";

interface Props {
  item: AssignedItem;
  isAssigned: boolean;
  assignedTo?: Recipient;
  onUnassign?: () => void;
  onMobileAssign?: () => void;
  isDragOverlay?: boolean;
}

export default function ProductPoolItem({
  item,
  isAssigned,
  assignedTo,
  onUnassign,
  onMobileAssign,
  isDragOverlay,
}: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: item.cartItemId,
    disabled: isAssigned,
  });

  const draggableProps = !isAssigned && !isDragOverlay ? { ...listeners, ...attributes } : {};

  return (
    <div
      ref={isDragOverlay ? undefined : setNodeRef}
      {...draggableProps}
      style={{
        background: isAssigned ? "var(--mawa-2)" : "var(--white)",
        border: `1px solid ${isAssigned ? "var(--green)" : "var(--line)"}`,
        borderRadius: "var(--r)",
        padding: "12px 14px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        opacity: isDragging && !isDragOverlay ? 0.4 : 1,
        transform: isDragging && !isDragOverlay ? "scale(0.98)" : undefined,
        transition: "opacity 0.15s ease, transform 0.15s ease, box-shadow 0.15s ease",
        marginBottom: 10,
        cursor: isAssigned ? "default" : isDragOverlay ? "grabbing" : "grab",
        touchAction: isAssigned ? "auto" : "none",
        userSelect: "none",
      }}
    >
      {!isAssigned && (
        <GripVertical size={16} style={{ color: "var(--ink-soft)", flexShrink: 0 }} aria-hidden />
      )}
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 10,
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
            draggable={false}
          />
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: 15,
            color: "var(--ink)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {item.productName}
        </div>
        <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
          {item.variantName} · Qty {item.quantity}
        </div>
        <div style={{ fontSize: 14, color: "var(--kumkum)", fontWeight: 600 }}>
          ₹{item.price * item.quantity}
        </div>
      </div>
      {isAssigned && assignedTo ? (
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              background: "var(--green)",
              color: "#fff",
              fontSize: 12,
              borderRadius: 20,
              padding: "3px 10px",
              fontFamily: "var(--font-sans)",
              whiteSpace: "nowrap",
              maxWidth: 120,
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {assignedTo.name}
          </span>
          {onUnassign && (
            <button
              type="button"
              onClick={onUnassign}
              aria-label="Unassign"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--ink-soft)",
                padding: 4,
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      ) : (
        !isDragOverlay && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onMobileAssign?.();
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "var(--kumkum)",
              color: "#fff",
              border: "none",
              borderRadius: 999,
              padding: "7px 12px",
              fontSize: 13,
              fontFamily: "var(--font-sans)",
              fontWeight: 600,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <UserPlus size={14} /> Assign
          </button>
        )
      )}
    </div>
  );
}

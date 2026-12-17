import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { toast } from "sonner";
import { X } from "lucide-react";
import type { AssignedItem, Recipient } from "@/types/giftRouting";
import type { GiftCartItem } from "@/hooks/useGiftRouting";
import ProductPoolItem from "./ProductPoolItem";
import RecipientDropZone from "./RecipientDropZone";

interface Props {
  cartItems: GiftCartItem[];
  recipients: Recipient[];
  assignments: Record<string, string>;
  assignItem: (cartItemId: string, recipientId: string) => void;
  unassignItem: (cartItemId: string) => void;
  allAssigned: (items: GiftCartItem[]) => boolean;
  unassignedCount: (items: GiftCartItem[]) => number;
  onNext: () => void;
  onBack: () => void;
}

function toAssigned(item: GiftCartItem): AssignedItem {
  return {
    cartItemId: item.cartItemId,
    productName: item.productName,
    variantName: item.variantName,
    variantId: item.variantId,
    variantIdNumeric: item.variantId.split("/").pop() ?? item.variantId,
    price: item.price,
    quantity: item.quantity,
    imageUrl: item.imageUrl,
  };
}

export default function Step2Assign({
  cartItems,
  recipients,
  assignments,
  assignItem,
  unassignItem,
  allAssigned,
  unassignedCount,
  onNext,
  onBack,
}: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));
  const [activeItem, setActiveItem] = useState<GiftCartItem | null>(null);
  const [mobileAssignTarget, setMobileAssignTarget] = useState<string | null>(null);
  const [showMobileSheet, setShowMobileSheet] = useState(false);
  const [shake, setShake] = useState(false);

  const unassigned = useMemo(
    () => cartItems.filter((it) => !assignments[it.cartItemId]),
    [cartItems, assignments],
  );
  const assigned = useMemo(
    () => cartItems.filter((it) => assignments[it.cartItemId]),
    [cartItems, assignments],
  );
  const recipientById = useMemo(
    () => Object.fromEntries(recipients.map((r) => [r.id, r])),
    [recipients],
  );
  const itemsByRecipient = useMemo(() => {
    const map = new Map<string, AssignedItem[]>();
    for (const it of cartItems) {
      const rid = assignments[it.cartItemId];
      if (!rid) continue;
      const arr = map.get(rid) ?? [];
      arr.push(toAssigned(it));
      map.set(rid, arr);
    }
    return map;
  }, [cartItems, assignments]);

  const handleDragStart = (e: DragStartEvent) => {
    const item = cartItems.find((it) => it.cartItemId === e.active.id);
    setActiveItem(item ?? null);
  };
  const handleDragEnd = (e: DragEndEvent) => {
    setActiveItem(null);
    const overId = e.over?.id;
    if (!overId) return;
    if (recipients.some((r) => r.id === overId)) {
      assignItem(String(e.active.id), String(overId));
    }
  };

  const unCount = unassignedCount(cartItems);
  const canContinue = allAssigned(cartItems);

  const handleContinue = () => {
    if (!canContinue) {
      setShake(true);
      setTimeout(() => setShake(false), 350);
      toast.error(`Assign all ${unCount} items before continuing`);
      return;
    }
    onNext();
  };

  const openMobileSheetFor = (cartItemId: string) => {
    setMobileAssignTarget(cartItemId);
    setShowMobileSheet(true);
  };
  const mobilePick = (recipientId: string) => {
    if (mobileAssignTarget) assignItem(mobileAssignTarget, recipientId);
    setMobileAssignTarget(null);
    setShowMobileSheet(false);
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveItem(null)}
    >
      <div
        style={{
          background: "var(--mawa)",
          border: "1px dashed var(--kumkum)",
          borderRadius: "var(--r)",
          padding: "12px 16px",
          marginBottom: 20,
          fontFamily: "var(--font-sans)",
          fontSize: 13.5,
          color: "var(--ink)",
          lineHeight: 1.5,
        }}
      >
        <strong style={{ color: "var(--kumkum)" }}>How to assign:</strong> Drag any cart item card
        on the left and drop it onto a recipient on the right. Or tap the{" "}
        <span
          style={{
            background: "var(--kumkum)",
            color: "#fff",
            padding: "1px 8px",
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          Assign
        </span>{" "}
        button on a card to pick a recipient.
      </div>
      <div
        className="am-step2-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 32,
          alignItems: "flex-start",
        }}
      >
        {/* LEFT */}
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 22,
                color: "var(--ink)",
                margin: 0,
              }}
            >
              Cart Items
            </h2>
            <span
              style={{
                background: unCount === 0 ? "var(--green)" : "var(--saffron)",
                color: unCount === 0 ? "#fff" : "var(--ink)",
                fontSize: 12,
                fontFamily: "var(--font-sans)",
                borderRadius: 999,
                padding: "2px 10px",
              }}
            >
              {unCount === 0 ? "All assigned ✓" : `${unCount} unassigned`}
            </span>
          </div>

          {unassigned.length > 0 && (
            <div>
              {unassigned.map((it) => (
                <ProductPoolItem
                  key={it.cartItemId}
                  item={toAssigned(it)}
                  isAssigned={false}
                  onMobileAssign={() => openMobileSheetFor(it.cartItemId)}
                />
              ))}
            </div>
          )}

          {assigned.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div
                style={{
                  fontSize: 12,
                  textTransform: "uppercase",
                  letterSpacing: "0.14em",
                  color: "var(--ink-soft)",
                  marginBottom: 8,
                }}
              >
                Assigned
              </div>
              {assigned.map((it) => (
                <ProductPoolItem
                  key={it.cartItemId}
                  item={toAssigned(it)}
                  isAssigned
                  assignedTo={recipientById[assignments[it.cartItemId]]}
                  onUnassign={() => unassignItem(it.cartItemId)}
                />
              ))}
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 22,
              color: "var(--ink)",
              margin: "0 0 14px",
            }}
          >
            Recipients
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {recipients.map((r) => (
              <RecipientDropZone
                key={r.id}
                recipient={r}
                assignedItems={itemsByRecipient.get(r.id) ?? []}
                onUnassignItem={unassignItem}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={shake ? "am-shake" : ""} style={{ marginTop: 40, display: "flex", gap: 12 }}>
        <button
          type="button"
          onClick={onBack}
          style={{
            padding: "14px 22px",
            borderRadius: "var(--r)",
            background: "transparent",
            color: "var(--ink)",
            border: "1px solid var(--line)",
            fontFamily: "var(--font-sans)",
            fontSize: 14,
            cursor: "pointer",
          }}
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={handleContinue}
          className="am-magnetic"
          style={{
            flex: 1,
            padding: "14px 22px",
            borderRadius: "var(--r)",
            background: canContinue ? "var(--kumkum)" : "var(--mawa-2)",
            color: canContinue ? "#fff" : "var(--ink-soft)",
            border: "none",
            fontFamily: "var(--font-serif)",
            fontSize: 17,
            cursor: "pointer",
          }}
        >
          Continue to Review →
        </button>
      </div>

      {/* Sticky mobile bar */}
      {unCount > 0 && (
        <div
          className="am-step2-mobile-bar"
          style={{
            position: "fixed",
            left: 0,
            right: 0,
            bottom: 0,
            background: "var(--saffron)",
            padding: "12px 20px",
            display: "none",
            zIndex: 40,
            fontFamily: "var(--font-sans)",
            fontSize: 14,
            color: "var(--ink)",
          }}
        >
          {unCount} items not assigned yet
        </div>
      )}

      {/* Mobile bottom sheet */}
      {showMobileSheet && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            display: "flex",
            alignItems: "flex-end",
          }}
        >
          <div
            onClick={() => setShowMobileSheet(false)}
            style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.45)" }}
          />
          <div
            style={{
              position: "relative",
              width: "100%",
              maxHeight: "80vh",
              overflow: "auto",
              background: "var(--white)",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 24,
            }}
          >
            <div
              style={{
                width: 40,
                height: 4,
                background: "var(--line)",
                borderRadius: 2,
                margin: "0 auto 16px",
              }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 20,
                  color: "var(--ink)",
                  margin: 0,
                }}
              >
                Send to…
              </h3>
              <button
                type="button"
                onClick={() => setShowMobileSheet(false)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--ink)",
                }}
              >
                <X size={20} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {recipients.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => mobilePick(r.id)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    background: "var(--mawa)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r)",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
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
                    {r.name.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{ fontFamily: "var(--font-serif)", fontSize: 15, color: "var(--ink)" }}
                    >
                      {r.name}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{r.city}</div>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowMobileSheet(false)}
              style={{
                marginTop: 16,
                width: "100%",
                background: "none",
                border: "none",
                color: "var(--ink-soft)",
                fontSize: 14,
                padding: 10,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <DragOverlay>
        {activeItem ? (
          <div style={{ width: 320 }}>
            <ProductPoolItem item={toAssigned(activeItem)} isAssigned={false} isDragOverlay />
          </div>
        ) : null}
      </DragOverlay>

      <style>{`
        @keyframes amShake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-4px)} 40%{transform:translateX(4px)} 60%{transform:translateX(-3px)} 80%{transform:translateX(3px)} }
        .am-shake { animation: amShake 0.32s ease both; }
        @media (max-width: 768px) {
          .am-step2-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
          .am-step2-mobile-bar { display: block !important; }
        }
      `}</style>
    </DndContext>
  );
}

import { useCallback, useState } from "react";
import type { AssignedItem, Recipient, Shipment } from "@/types/giftRouting";

export interface GiftCartItem {
  cartItemId: string;
  productName: string;
  variantName: string;
  variantId: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export function useGiftRouting() {
  const [assignments, setAssignments] = useState<Record<string, string>>({});

  const assignItem = useCallback((cartItemId: string, recipientId: string) => {
    setAssignments((prev) => ({ ...prev, [cartItemId]: recipientId }));
  }, []);

  const unassignItem = useCallback((cartItemId: string) => {
    setAssignments((prev) => ({ ...prev, [cartItemId]: "" }));
  }, []);

  const resetAssignments = useCallback(() => setAssignments({}), []);

  const allAssigned = useCallback(
    (cartItems: GiftCartItem[]) =>
      cartItems.length > 0 && cartItems.every((it) => assignments[it.cartItemId]),
    [assignments],
  );

  const unassignedCount = useCallback(
    (cartItems: GiftCartItem[]) => cartItems.filter((it) => !assignments[it.cartItemId]).length,
    [assignments],
  );

  const getShipments = useCallback(
    (cartItems: GiftCartItem[], recipients: Recipient[]): Shipment[] => {
      const byRecipient = new Map<string, AssignedItem[]>();
      for (const it of cartItems) {
        const rid = assignments[it.cartItemId];
        if (!rid) continue;
        const variantIdNumeric = it.variantId.split("/").pop() ?? it.variantId;
        const ai: AssignedItem = {
          cartItemId: it.cartItemId,
          productName: it.productName,
          variantName: it.variantName,
          variantId: it.variantId,
          variantIdNumeric,
          price: it.price,
          quantity: it.quantity,
          imageUrl: it.imageUrl,
        };
        const arr = byRecipient.get(rid) ?? [];
        arr.push(ai);
        byRecipient.set(rid, arr);
      }
      const shipments: Shipment[] = [];
      for (const r of recipients) {
        const items = byRecipient.get(r.id);
        if (!items || items.length === 0) continue;
        const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
        shipments.push({ recipient: r, items, subtotal });
      }
      return shipments;
    },
    [assignments],
  );

  return {
    assignments,
    assignItem,
    unassignItem,
    resetAssignments,
    allAssigned,
    unassignedCount,
    getShipments,
  };
}

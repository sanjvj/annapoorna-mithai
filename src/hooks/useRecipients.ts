import { useCallback, useEffect, useState } from "react";
import type { Recipient } from "@/types/giftRouting";

const STORAGE_KEY = "am_recipients";

function loadInitial(): Recipient[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Recipient[]) : [];
  } catch {
    return [];
  }
}

export function useRecipients() {
  const [recipients, setRecipients] = useState<Recipient[]>(() => loadInitial());

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(recipients));
    } catch {}
  }, [recipients]);

  const addRecipient = useCallback((data: Omit<Recipient, "id">) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const next: Recipient = { id, ...data };
    setRecipients((prev) => [...prev, next]);
    return next;
  }, []);

  const updateRecipient = useCallback((id: string, data: Omit<Recipient, "id">) => {
    setRecipients((prev) => prev.map((r) => (r.id === id ? { id, ...data } : r)));
  }, []);

  const deleteRecipient = useCallback((id: string) => {
    setRecipients((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { recipients, addRecipient, updateRecipient, deleteRecipient };
}

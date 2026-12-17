import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

type ToastTone = "default" | "success" | "error";
type ToastItem = { id: number; message: string; tone: ToastTone; duration: number };
type Ctx = {
  show: (msg: string, opts?: { tone?: ToastTone; duration?: number }) => void;
};

const ToastCtx = createContext<Ctx>({ show: () => {} });
const MAX_VISIBLE = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = useCallback<Ctx["show"]>((message, opts) => {
    const id = Date.now() + Math.random();
    const item: ToastItem = {
      id,
      message,
      tone: opts?.tone ?? "default",
      duration: opts?.duration ?? 2800,
    };
    setToasts((t) => [...t.slice(-(MAX_VISIBLE - 1)), item]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((all) => all.filter((x) => x.id !== id));
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div className="am-toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <ToastView key={t.id} item={t} onDone={() => dismiss(t.id)} />
        ))}
      </div>
      <style>{`
        .am-toast-stack {
          position: fixed;
          z-index: 9999;
          pointer-events: none;
          display: flex;
          flex-direction: column-reverse;
          gap: 10px;
          right: 24px;
          bottom: 24px;
          align-items: flex-end;
        }
        @media (max-width: 640px) {
          .am-toast-stack {
            right: 16px;
            left: 16px;
            bottom: 16px;
            align-items: stretch;
          }
        }
      `}</style>
    </ToastCtx.Provider>
  );
}

function toneColor(tone: ToastTone) {
  switch (tone) {
    case "success":
      return "var(--green)";
    case "error":
      return "var(--kumkum)";
    default:
      return "var(--saffron)";
  }
}

function ToastView({ item, onDone }: { item: ToastItem; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const exitT = setTimeout(() => setLeaving(true), item.duration);
    const removeT = setTimeout(onDone, item.duration + 300);
    return () => {
      clearTimeout(exitT);
      clearTimeout(removeT);
    };
  }, [item.duration, onDone]);

  return (
    <div
      role="status"
      style={{
        background: "var(--ink)",
        color: "var(--mawa)",
        padding: "12px 18px 14px",
        borderRadius: 12,
        fontSize: 14,
        fontWeight: 500,
        boxShadow: "0 14px 36px -14px rgba(0,0,0,0.5)",
        minWidth: 240,
        maxWidth: 360,
        position: "relative",
        overflow: "hidden",
        pointerEvents: "auto",
        animation: leaving
          ? "am-toast-out 0.3s cubic-bezier(0.4,0,0.2,1) both"
          : "am-toast-up 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <span
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: toneColor(item.tone),
          flexShrink: 0,
        }}
      />
      <span style={{ flex: 1 }}>{item.message}</span>
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 2,
          background: toneColor(item.tone),
          transformOrigin: "left center",
          animation: `am-toast-bar ${item.duration}ms linear forwards`,
        }}
      />
    </div>
  );
}

export function useToast() {
  return useContext(ToastCtx);
}

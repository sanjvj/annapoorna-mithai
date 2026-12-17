import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createGiftOrder, fulfillGiftOrders } from "@/lib/gift-payment.functions";
import type { Shipment } from "@/types/giftRouting";

interface Props {
  shipments: Shipment[];
  grandTotal: number;
  onSuccess: (orderIds: string[], paymentId: string) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (response: any) => void) => void;
    };
  }
}

export default function Step4Payment({ shipments, grandTotal, onSuccess }: Props) {
  const navigate = useNavigate();
  const createOrder = useServerFn(createGiftOrder);
  const fulfillOrders = useServerFn(fulfillGiftOrders);
  const [paymentStatus, setPaymentStatus] = useState<
    "loading" | "ready" | "processing" | "error" | "cancelled"
  >("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [errorDetail, setErrorDetail] = useState("");
  const [capturedPaymentId, setCapturedPaymentId] = useState("");
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;
    initPayment();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function initPayment() {
    try {
      setPaymentStatus("loading");
      setErrorMessage("");
      setErrorDetail("");

      let orderId: string | undefined = undefined;
      let amount = Math.round(grandTotal * 100);
      let keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || "";

      try {
        const data = await createOrder({ data: { grandTotal } });
        if (data?.razorpayOrderId) orderId = data.razorpayOrderId;
        if (data?.amount) amount = data.amount;
        if (data?.keyId) keyId = data.keyId;
      } catch (err) {
        console.warn("Gift routing order creation fallback:", err);
      }

      setPaymentStatus("ready");
      await loadRazorpayAndOpen(orderId, amount, keyId);
    } catch (err: any) {
      console.error("initPayment error:", err);
      setErrorMessage(err?.message || "Something went wrong initializing payment.");
      setPaymentStatus("error");
    }
  }

  async function loadRazorpayAndOpen(orderId: string | undefined, amount: number, keyId: string) {
    return new Promise<void>((resolve, reject) => {
      if (window.Razorpay) {
        openRazorpay(orderId, amount, keyId);
        return resolve();
      }
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
      );
      if (existing) {
        existing.addEventListener("load", () => {
          openRazorpay(orderId, amount, keyId);
          resolve();
        });
        existing.addEventListener("error", () =>
          reject(new Error("Failed to load Razorpay checkout script.")),
        );
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => {
        openRazorpay(orderId, amount, keyId);
        resolve();
      };
      script.onerror = () => {
        setErrorMessage(
          "Failed to load Razorpay checkout script. Please disable ad/script blockers and try again.",
        );
        setPaymentStatus("error");
        reject(new Error("Razorpay script failed to load"));
      };
      document.body.appendChild(script);
    });
  }

  function openRazorpay(orderId: string | undefined, amount: number, keyId: string) {
    try {
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK not available on window.");
      }
      const rzpOptions: Record<string, unknown> = {
        key: keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || "",
        amount: amount || 100,
        currency: "INR",
        name: "Annapoorna Mithai",
        description: `Gifts for ${shipments.length} ${shipments.length === 1 ? "person" : "people"}`,
        handler: async (response: any) => {
          await handlePaymentSuccess(response);
        },
        theme: { color: "#A21B1B" },
        modal: {
          ondismiss: () => setPaymentStatus("cancelled"),
        },
      };
      if (orderId) {
        rzpOptions.order_id = orderId;
      }
      const rzp = new window.Razorpay(rzpOptions);
      rzp.on("payment.failed", (response: any) => {
        setErrorMessage(`Payment failed: ${response?.error?.description || "Unknown error"}`);
        setErrorDetail(`Error code: ${response?.error?.code || "n/a"}`);
        setPaymentStatus("error");
      });
      rzp.open();
    } catch (err: any) {
      setErrorMessage(`Failed to open Razorpay: ${err?.message || err}`);
      setPaymentStatus("error");
    }
  }

  async function handlePaymentSuccess(razorpayResponse: any) {
    const paymentId = razorpayResponse?.razorpay_payment_id || "";
    try {
      setPaymentStatus("processing");
      setCapturedPaymentId(paymentId);

      const data = await fulfillOrders({
        data: {
          razorpayPaymentId: razorpayResponse.razorpay_payment_id,
          razorpayOrderId: razorpayResponse.razorpay_order_id,
          razorpaySignature: razorpayResponse.razorpay_signature,
          shipments,
          grandTotal,
        },
      });

      if (data?.errors?.length) {
        setErrorMessage(
          `Payment was captured (₹${grandTotal}) but order creation failed. Please contact us immediately with your Payment ID.`,
        );
        setErrorDetail(`Payment ID: ${paymentId} — ${data.errors.join("; ")}`);
        setPaymentStatus("error");
        return;
      }

      const orderIds: string[] = data.shopifyOrderIds || [];
      onSuccess(orderIds, paymentId);
    } catch (err: any) {
      setErrorMessage(
        "Payment was captured but something went wrong creating your orders. Please contact us with your Payment ID.",
      );
      setErrorDetail(`Payment ID: ${paymentId}`);
      setPaymentStatus("error");
    }
  }

  const copyPaymentId = () => {
    if (!capturedPaymentId) return;
    navigator.clipboard.writeText(capturedPaymentId);
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      {paymentStatus === "loading" && (
        <div style={{ textAlign: "center", marginTop: 60 }}>
          <div
            style={{
              display: "inline-block",
              width: 40,
              height: 40,
              border: "3px solid var(--line)",
              borderTopColor: "var(--kumkum)",
              borderRadius: "50%",
              animation: "amPaySpin 0.8s linear infinite",
            }}
          />
          <div style={{ marginTop: 14, fontSize: 15, color: "var(--ink-soft)" }}>
            Preparing your payment…
          </div>
        </div>
      )}

      {paymentStatus === "ready" && (
        <div style={{ textAlign: "center", marginTop: 60, color: "var(--ink-soft)", fontSize: 14 }}>
          Opening Razorpay checkout…
        </div>
      )}

      {paymentStatus === "processing" && (
        <div style={{ textAlign: "center", marginTop: 60 }}>
          <div
            style={{
              display: "inline-block",
              width: 48,
              height: 48,
              border: "3px solid var(--line)",
              borderTopColor: "var(--kumkum)",
              borderRadius: "50%",
              animation: "amPaySpin 0.8s linear infinite",
            }}
          />
          <div
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 22,
              color: "var(--ink)",
              marginTop: 18,
            }}
          >
            Payment confirmed!
          </div>
          <div style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 6 }}>
            Creating your gift orders…
          </div>
        </div>
      )}

      {paymentStatus === "cancelled" && (
        <div
          style={{
            maxWidth: 520,
            margin: "60px auto 0",
            background: "var(--rosewater)",
            border: "1px solid var(--kumkum)",
            borderRadius: "var(--r-lg)",
            padding: 28,
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "Fraunces",
              fontSize: 22,
              color: "var(--kumkum)",
              marginBottom: 8,
            }}
          >
            Payment cancelled
          </p>
          <p style={{ fontSize: 14, color: "var(--ink)", marginBottom: 20 }}>
            No amount was charged. Would you like to try again?
          </p>
          <button
            onClick={() => {
              hasInitialized.current = false;
              initPayment();
            }}
            style={{
              background: "var(--kumkum)",
              color: "white",
              border: "none",
              borderRadius: "var(--r)",
              padding: "10px 20px",
              fontFamily: "Fraunces",
              fontSize: 15,
              cursor: "pointer",
            }}
          >
            Try Again
          </button>
        </div>
      )}

      {paymentStatus === "error" && (
        <div
          style={{
            maxWidth: 520,
            margin: "60px auto 0",
            background: "var(--rosewater)",
            border: "1px solid var(--kumkum)",
            borderRadius: "var(--r-lg)",
            padding: 28,
          }}
        >
          <p
            style={{
              fontFamily: "Fraunces",
              fontSize: 22,
              color: "var(--kumkum)",
              marginBottom: 12,
            }}
          >
            Something went wrong
          </p>
          <p
            style={{
              fontFamily: "Hanken Grotesk",
              fontSize: 14,
              color: "var(--ink)",
              marginBottom: 8,
              lineHeight: 1.6,
            }}
          >
            {errorMessage}
          </p>
          {errorDetail && (
            <p
              style={{
                fontFamily: "monospace",
                fontSize: 12,
                color: "var(--ink-soft)",
                background: "rgba(0,0,0,0.05)",
                padding: "8px 12px",
                borderRadius: 8,
                marginBottom: 16,
                wordBreak: "break-all",
              }}
            >
              {errorDetail}
            </p>
          )}
          {capturedPaymentId && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
              }}
            >
              <span style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                Payment ID: {capturedPaymentId}
              </span>
              <button
                onClick={copyPaymentId}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--kumkum)",
                }}
              >
                Copy
              </button>
            </div>
          )}
          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            {!capturedPaymentId && (
              <button
                onClick={() => {
                  hasInitialized.current = false;
                  initPayment();
                }}
                style={{
                  background: "var(--kumkum)",
                  color: "white",
                  border: "none",
                  borderRadius: "var(--r)",
                  padding: "10px 20px",
                  fontFamily: "Fraunces",
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                Try Again
              </button>
            )}
            <button
              onClick={() => navigate({ to: "/contact" })}
              style={{
                background: "none",
                border: "1px solid var(--line)",
                borderRadius: "var(--r)",
                padding: "10px 20px",
                fontFamily: "Hanken Grotesk",
                fontSize: 14,
                color: "var(--ink-soft)",
                cursor: "pointer",
              }}
            >
              Contact Us
            </button>
          </div>
        </div>
      )}

      <style>{`@keyframes amPaySpin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

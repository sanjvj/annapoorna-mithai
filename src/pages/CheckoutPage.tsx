import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ShoppingBag, ChevronDown, AlertCircle, Loader2 } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/brand/Toast";
import DeliveryForm from "@/components/checkout/DeliveryForm";
import CouponSection from "@/components/checkout/CouponSection";
import OrderSummary from "@/components/checkout/OrderSummary";
import { SuggestedProducts } from "@/components/checkout/SuggestedProducts";

import { useCheckout, validateDelivery } from "@/hooks/useCheckout";
import { createCheckoutOrder, fulfillCheckoutOrder } from "@/lib/checkout-payment.functions";
import { createGiftOrder, fulfillGiftOrders } from "@/lib/gift-payment.functions";
import { fetchShopifyShippingRates } from "@/lib/shopify";
import type { CheckoutCartItem, DeliveryDetails } from "@/types/checkout";
import type { Shipment } from "@/types/giftRouting";
import { saveAdminOrder } from "@/lib/order-store";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (response: any) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

type GiftCheckoutContext = {
  shipments: Shipment[];
  grandTotal: number;
  savedAt: number;
};

function readGiftCheckout(): GiftCheckoutContext | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem("am_gift_checkout");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GiftCheckoutContext;
    if (!parsed?.shipments?.length) return null;
    // Expire stale gift context after 30 min so it doesn't hijack a fresh cart
    if (parsed.savedAt && Date.now() - parsed.savedAt > 30 * 60 * 1000) {
      sessionStorage.removeItem("am_gift_checkout");
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default function CheckoutPage() {
  const { cart, cartCount, clearCart } = useCart();
  const navigate = useNavigate();
  const toast = useToast();
  const createOrder = useServerFn(createCheckoutOrder);
  const fulfillOrder = useServerFn(fulfillCheckoutOrder);
  const createGift = useServerFn(createGiftOrder);
  const fulfillGifts = useServerFn(fulfillGiftOrders);

  const [giftCtx] = useState<GiftCheckoutContext | null>(() => readGiftCheckout());
  const isGiftMode = !!giftCtx;

  const cartItems: CheckoutCartItem[] = useMemo(() => {
    if (giftCtx) {
      return giftCtx.shipments.flatMap((s) =>
        s.items.map((it) => ({
          variantId: it.variantId,
          productName: it.productName,
          variantName: it.variantName,
          price: it.price,
          quantity: it.quantity,
          imageUrl: it.imageUrl,
        })),
      );
    }
    return Object.values(cart).map((l) => ({
      variantId: l.selectedVariant.id,
      productName: l.product.name,
      variantName: l.selectedVariant.label,
      price: l.selectedVariant.price,
      quantity: l.quantity,
      imageUrl: l.product.image ?? l.product.images?.[0]?.url ?? "",
    }));
  }, [cart, giftCtx]);

  // Shopify-calculated delivery (rate auto-picked = cheapest)
  const [deliveryStatus, setDeliveryStatus] = useState<
    "idle" | "loading" | "ready" | "unavailable"
  >("idle");
  const [deliveryOverride, setDeliveryOverride] = useState<number | null>(null);
  const [deliveryLabel, setDeliveryLabel] = useState<string>("");

  const {
    isMember,
    deliveryDetails,
    appliedCoupon,
    couponLoading,
    couponError,
    availableCoupons,
    couponsLoading,
    paymentStatus,
    errorMessage,
    subtotal,
    discountAmount,
    deliveryCharge,
    grandTotal,
    updateDeliveryDetails,
    applyCoupon,
    removeCoupon,
    fetchAvailableCoupons,
    setPaymentStatus,
    setErrorMessage,
  } = useCheckout(cartItems, deliveryOverride);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summaryOpen, setSummaryOpen] = useState(false);
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (isGiftMode) {
      if (!giftCtx || giftCtx.shipments.length === 0) {
        if (!redirectedRef.current) {
          redirectedRef.current = true;
          toast.show("Gift cart is empty");
          navigate({ to: "/cart" });
        }
      }
      return;
    }
    if (cartCount() === 0 && !redirectedRef.current && paymentStatus !== "success") {
      redirectedRef.current = true;
      toast.show("Your cart is empty");
      navigate({ to: "/cart" });
    }
  }, [cartCount, navigate, toast, paymentStatus, isGiftMode, giftCtx]);

  useEffect(() => {
    fetchAvailableCoupons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch live shipping rates from Shopify whenever the address (or cart) is complete.
  // Single-address: one fetch. Gift mode: per-shipment fetch, summed.
  // FALLBACK: if Shopify returns no rates (e.g. weight bands not configured for cart
  // weight), we use an internal flat-rate so checkout is never blocked.
  useEffect(() => {
    if (cartItems.length === 0) return;

    let cancelled = false;

    // TEMP: free delivery when the cart contains only the Test product (for QA).
    const isTestOnly = cartItems.length > 0 && cartItems.every((c) => /test/i.test(c.productName));

    // Internal fallback when Shopify has no matching rate for the cart.
    const fallbackRate = (sub: number) => (isTestOnly ? 0 : sub >= 1000 ? 0 : 80);

    async function run() {
      if (isGiftMode && giftCtx) {
        // Each recipient ships independently — sum cheapest rate per shipment.
        setDeliveryStatus("loading");
        try {
          let total = 0;
          let label = "";
          let usedFallback = false;
          for (const s of giftCtx.shipments) {
            const opts = await fetchShopifyShippingRates(
              s.items.map((it) => ({ variantId: it.variantId, quantity: it.quantity })),
              {
                firstName: s.recipient.name.split(" ")[0],
                lastName: s.recipient.name.split(" ").slice(1).join(" ") || ".",
                address1: s.recipient.addressLine1,
                address2: s.recipient.addressLine2,
                city: s.recipient.city,
                province: s.recipient.state,
                zip: s.recipient.pincode,
                phone: s.recipient.mobile,
              },
            );
            if (opts.length === 0) {
              const subForShip = s.items.reduce((a, it) => a + it.price * it.quantity, 0);
              total += fallbackRate(subForShip);
              usedFallback = true;
            } else {
              const cheapest = opts.reduce((a, b) => (a.amount <= b.amount ? a : b));
              total += cheapest.amount;
              if (!label) label = cheapest.title;
            }
          }
          if (cancelled) return;
          setDeliveryOverride(Math.round(total));
          setDeliveryLabel(
            giftCtx.shipments.length > 1
              ? `${giftCtx.shipments.length} shipments${usedFallback ? " · standard" : ""}`
              : label || "Standard shipping",
          );
          setDeliveryStatus("ready");
        } catch {
          if (!cancelled) {
            setDeliveryOverride(fallbackRate(subtotal));
            setDeliveryLabel("Standard shipping");
            setDeliveryStatus("ready");
          }
        }
        return;
      }

      // Single-address flow — require the address fields before calling Shopify.
      const d = deliveryDetails;
      const ready =
        d.addressLine1.trim().length > 0 &&
        d.city.trim().length > 0 &&
        d.state.trim().length > 0 &&
        /^\d{6}$/.test(d.pincode);
      if (!ready) {
        setDeliveryStatus("idle");
        setDeliveryOverride(null);
        setDeliveryLabel("");
        return;
      }
      setDeliveryStatus("loading");
      try {
        const opts = await fetchShopifyShippingRates(
          cartItems.map((c) => ({ variantId: c.variantId, quantity: c.quantity })),
          {
            firstName: d.fullName.split(" ")[0] || "Customer",
            lastName: d.fullName.split(" ").slice(1).join(" ") || ".",
            address1: d.addressLine1,
            address2: d.addressLine2,
            city: d.city,
            province: d.state,
            zip: d.pincode,
            phone: d.mobile,
          },
        );
        if (cancelled) return;
        if (opts.length === 0) {
          // Fallback so checkout isn't blocked when Shopify weight bands don't match.
          setDeliveryOverride(fallbackRate(subtotal));
          setDeliveryLabel("Standard shipping");
          setDeliveryStatus("ready");
          return;
        }
        const cheapest = opts.reduce((a, b) => (a.amount <= b.amount ? a : b));
        setDeliveryOverride(Math.round(cheapest.amount));
        setDeliveryLabel(cheapest.title);
        setDeliveryStatus("ready");
      } catch {
        if (!cancelled) {
          setDeliveryOverride(fallbackRate(subtotal));
          setDeliveryLabel("Standard shipping");
          setDeliveryStatus("ready");
        }
      }
    }

    // Debounce so typing the pincode doesn't fire N requests.
    const t = setTimeout(run, 400);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isGiftMode,
    giftCtx,
    cartItems.length,
    subtotal,
    deliveryDetails.addressLine1,
    deliveryDetails.addressLine2,
    deliveryDetails.city,
    deliveryDetails.state,
    deliveryDetails.pincode,
  ]);

  const handlePay = async () => {
    let errs: Record<string, string> = {};
    if (isGiftMode) {
      if (!deliveryDetails.fullName || deliveryDetails.fullName.trim().length < 2)
        errs.fullName = "Please enter your full name";
      if (!/^\d{10}$/.test(deliveryDetails.mobile))
        errs.mobile = "Enter a valid 10-digit mobile number";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(deliveryDetails.email))
        errs.email = "Enter a valid email address";
    } else {
      errs = validateDelivery(deliveryDetails);
    }
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      const form = document.querySelector<HTMLElement>("[data-checkout-form]");
      if (form) {
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        form.classList.remove("am-co-shake");
        void form.offsetWidth;
        form.classList.add("am-co-shake");
      }
      return;
    }

    setPaymentStatus("loading");
    setErrorMessage("");
    try {
      let keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || "";
      let amount = Math.round(grandTotal * 100);
      let currency = "INR";
      let razorpayOrderId: string | undefined = undefined;

      try {
        const data = isGiftMode
          ? await createGift({ data: { grandTotal } })
          : await createOrder({ data: { grandTotal } });
        if (data?.keyId) keyId = data.keyId;
        if (data?.amount) amount = data.amount;
        if (data?.currency) currency = data.currency;
        if (data?.razorpayOrderId) razorpayOrderId = data.razorpayOrderId;
      } catch (err) {
        console.warn("Server order creation fallback to direct Razorpay payload:", err);
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay. Please disable ad blockers and try again.");
      }

      const rzpOptions: Record<string, unknown> = {
        key: keyId,
        amount,
        currency,
        name: "Annapoorna Mithai",
        description: isGiftMode
          ? `Gift orders — ${giftCtx?.shipments.length ?? 0} recipient${(giftCtx?.shipments.length ?? 0) === 1 ? "" : "s"}`
          : `Order — ${cartItems.length} item${cartItems.length === 1 ? "" : "s"}`,
        prefill: {
          name: deliveryDetails.fullName,
          email: deliveryDetails.email,
          contact: deliveryDetails.mobile,
        },
        notes: { source: "annapoorna_mithai_website", mode: isGiftMode ? "gift" : "single" },
        theme: { color: "#A21B1B" },
        modal: {
          ondismiss: () => setPaymentStatus("idle"),
        },
        handler: async (response: any) => {
          await handleSuccess(response, razorpayOrderId || response.razorpay_order_id || "");
        },
      };

      if (razorpayOrderId) {
        rzpOptions.order_id = razorpayOrderId;
      }

      const rzp = new window.Razorpay(rzpOptions);
      rzp.on("payment.failed", (resp: any) => {
        setErrorMessage(`Payment failed: ${resp?.error?.description || "Unknown error"}`);
        setPaymentStatus("error");
      });
      rzp.open();
    } catch (e: any) {
      setErrorMessage(e?.message || "Something went wrong initializing payment.");
      setPaymentStatus("error");
    }
  };

  const handleSuccess = async (resp: any, razorpayOrderId: string) => {
    try {
      setPaymentStatus("processing");

      const paymentId = resp.razorpay_payment_id || `pay_${Date.now()}`;
      let orderId = resp.razorpay_order_id || `#AM-${Date.now().toString().slice(-6)}`;

      if (isGiftMode && giftCtx) {
        let result: any = null;
        try {
          result = await fulfillGifts({
            data: {
              razorpayPaymentId: paymentId,
              razorpayOrderId: resp.razorpay_order_id || razorpayOrderId,
              razorpaySignature: resp.razorpay_signature,
              shipments: giftCtx.shipments,
              grandTotal,
              discountAmount,
              deliveryCharge,
              appliedCoupon: appliedCoupon
                ? {
                    code: appliedCoupon.code,
                    discountType: appliedCoupon.discountType,
                    discountValue: appliedCoupon.discountValue,
                    discountAmount: appliedCoupon.discountAmount,
                  }
                : null,
            },
          });
        } catch (err) {
          console.warn("fulfillGifts error / fallback:", err);
        }

        if (result?.shopifyOrderIds?.[0]) {
          orderId = result.shopifyOrderIds[0];
        } else if (result?.batchId) {
          orderId = result.batchId;
        }

        // Save individual orders for EACH recipient to the Admin Store
        try {
          giftCtx.shipments.forEach((shipment, index) => {
            const recipientOrderId = result?.shopifyOrderIds?.[index] || `${orderId}-${index + 1}`;
            saveAdminOrder({
              id: recipientOrderId,
              paymentId: result?.paymentId || paymentId,
              razorpayOrderId,
              customerName: shipment.recipient.name,
              email: deliveryDetails.email || "gift@annapoornamithai.com",
              phone: shipment.recipient.mobile,
              address: `${shipment.recipient.addressLine1}${shipment.recipient.addressLine2 ? `, ${shipment.recipient.addressLine2}` : ""}`,
              city: shipment.recipient.city,
              state: shipment.recipient.state,
              pincode: shipment.recipient.pincode,
              items: shipment.items.map((item) => ({
                name: item.productName,
                variant: item.variantName,
                quantity: item.quantity,
                price: item.price,
                image: item.imageUrl,
              })),
              subtotal: shipment.subtotal,
              discount: 0,
              delivery: 0,
              total: shipment.subtotal,
              status: "Paid",
              paymentStatus: "Paid",
              fulfillmentStatus: "Unfulfilled",
              deliveryStatus: "Pending",
              type: "Gift",
              channel: "Online Store",
              date: new Date().toISOString(),
              notes: `Multi-recipient Gift Shipment ${index + 1} of ${giftCtx.shipments.length} | Sender: ${deliveryDetails.fullName || "Customer"} (${deliveryDetails.mobile})`,
            });
          });
        } catch (saveErr) {
          console.error("Gift shipments saveAdminOrder error:", saveErr);
        }

        try {
          sessionStorage.setItem(
            "am_last_order",
            JSON.stringify({
              orderId,
              shopifyOrderIds: result?.shopifyOrderIds,
              batchId: result?.batchId,
              paymentId: result?.paymentId || paymentId,
              mode: "gift",
              grandTotal,
              subtotal,
              discount: discountAmount,
              delivery: deliveryCharge,
              cartItems,
              shipments: giftCtx.shipments,
              deliveryDetails,
              appliedCoupon,
              date: new Date().toISOString(),
            }),
          );
          sessionStorage.removeItem("am_gift_checkout");
        } catch {}

        setPaymentStatus("success");
        clearCart();
        navigate({ to: "/order-confirmation" });
        return;
      }

      let result: any = null;
      try {
        result = await fulfillOrder({
          data: {
            razorpayPaymentId: paymentId,
            razorpayOrderId: resp.razorpay_order_id || razorpayOrderId,
            razorpaySignature: resp.razorpay_signature,
            deliveryDetails,
            cartItems,
            subtotal,
            discountAmount,
            deliveryCharge,
            grandTotal,
            appliedCoupon: appliedCoupon
              ? {
                  code: appliedCoupon.code,
                  discountType: appliedCoupon.discountType,
                  discountValue: appliedCoupon.discountValue,
                  discountAmount: appliedCoupon.discountAmount,
                }
              : null,
          },
        });
      } catch (err) {
        console.warn("fulfillOrder error / fallback:", err);
      }

      if (result?.shopifyOrderId) {
        orderId = result.shopifyOrderId;
      }

      try {
        sessionStorage.setItem(
          "am_last_order",
          JSON.stringify({
            orderId,
            paymentId: result?.paymentId || paymentId,
            grandTotal,
            subtotal,
            discount: discountAmount,
            delivery: deliveryCharge,
            cartItems,
            deliveryDetails,
            appliedCoupon,
            date: new Date().toISOString(),
          }),
        );
      } catch {}

      try {
        saveAdminOrder({
          id: orderId,
          paymentId: result?.paymentId || paymentId,
          razorpayOrderId,
          customerName: deliveryDetails.fullName,
          email: deliveryDetails.email,
          phone: deliveryDetails.mobile,
          address: `${deliveryDetails.addressLine1}${deliveryDetails.addressLine2 ? `, ${deliveryDetails.addressLine2}` : ""}`,
          city: deliveryDetails.city,
          state: deliveryDetails.state,
          pincode: deliveryDetails.pincode,
          items: cartItems.map((item) => ({
            name: item.productName,
            variant: item.variantName,
            quantity: item.quantity,
            price: item.price,
          })),
          subtotal,
          discount: discountAmount,
          delivery: deliveryCharge,
          total: grandTotal,
          status: "Paid",
          type: isGiftMode ? "Gift" : "Single",
          date: new Date().toISOString(),
        });
      } catch (saveErr) {
        console.error("saveAdminOrder error:", saveErr);
      }

      setPaymentStatus("success");
      clearCart();
      navigate({ to: "/order-confirmation" });
    } catch (e: any) {
      setErrorMessage(
        e?.message ||
          "Payment was captured but order creation failed. Please contact us immediately.",
      );
      setPaymentStatus("error");
    }
  };

  // Empty cart guard (also handled via redirect above)
  if (cartItems.length === 0 && paymentStatus !== "success") {
    return (
      <Layout>
        <section
          style={{
            maxWidth: 560,
            margin: "0 auto",
            padding: "100px var(--pad)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 999,
              background: "var(--mawa-2)",
              color: "var(--kumkum)",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 22px",
            }}
          >
            <ShoppingBag size={36} />
          </div>
          <h1
            style={{
              fontFamily: "Fraunces",
              fontSize: 32,
              fontWeight: 600,
              color: "var(--ink)",
            }}
          >
            Your cart is empty
          </h1>
          <Link
            to="/shop"
            style={{
              display: "inline-block",
              marginTop: 22,
              padding: "12px 24px",
              borderRadius: 999,
              background: "var(--kumkum)",
              color: "#fff",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Browse Products
          </Link>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <section
        style={{
          background: "var(--mawa)",
          minHeight: "calc(100vh - 200px)",
          padding: "40px var(--pad) 80px",
        }}
      >
        <div style={{ maxWidth: "var(--maxw)", margin: "0 auto" }}>
          <header style={{ marginBottom: 40 }}>
            <div
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 13,
                color: "var(--ink-soft)",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Link to="/cart" style={{ color: "var(--ink-soft)" }}>
                Cart
              </Link>
              <span>›</span>
              <span style={{ color: "var(--ink)" }}>Checkout</span>
            </div>
            <h1
              style={{
                fontFamily: "Fraunces, var(--font-serif)",
                fontSize: 36,
                fontWeight: 600,
                color: "var(--ink)",
                marginTop: 8,
                letterSpacing: "-0.02em",
              }}
            >
              Checkout
            </h1>
            <p
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 14,
                color: "var(--ink-soft)",
                marginTop: 4,
              }}
            >
              You're one step away
            </p>
          </header>

          {paymentStatus === "loading" || paymentStatus === "processing" ? (
            <PaymentStateView status={paymentStatus} />
          ) : paymentStatus === "error" ? (
            <ErrorView message={errorMessage} onRetry={() => setPaymentStatus("idle")} />
          ) : (
            <div className="am-co-grid">
              {/* Mobile summary accordion */}
              <div className="am-co-summary-mobile">
                <button
                  type="button"
                  onClick={() => setSummaryOpen((o) => !o)}
                  style={{
                    width: "100%",
                    background: "var(--white)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r-lg)",
                    padding: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Fraunces",
                      fontSize: 16,
                      color: "var(--ink)",
                      fontWeight: 600,
                    }}
                  >
                    Order Summary · ₹{grandTotal}
                  </span>
                  <ChevronDown
                    size={20}
                    style={{
                      transform: summaryOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s ease",
                      color: "var(--ink-soft)",
                    }}
                  />
                </button>
                {summaryOpen && (
                  <div style={{ marginTop: 12 }}>
                    <OrderSummary
                      cartItems={cartItems}
                      subtotal={subtotal}
                      discountAmount={discountAmount}
                      deliveryCharge={deliveryCharge}
                      grandTotal={grandTotal}
                      appliedCoupon={appliedCoupon}
                      isPaying={false}
                      onPay={handlePay}
                      deliveryStatus={deliveryStatus}
                      deliveryLabel={deliveryLabel}
                    />
                  </div>
                )}
              </div>

              <div>
                {isGiftMode && giftCtx ? (
                  <GiftRecipientsSummary
                    shipments={giftCtx.shipments}
                    sender={deliveryDetails}
                    errors={errors}
                    onChangeSender={updateDeliveryDetails}
                  />
                ) : (
                  <DeliveryForm
                    details={deliveryDetails}
                    onChange={updateDeliveryDetails}
                    errors={errors}
                  />
                )}
                <CouponSection
                  availableCoupons={availableCoupons}
                  couponsLoading={couponsLoading}
                  appliedCoupon={appliedCoupon}
                  couponLoading={couponLoading}
                  couponError={couponError}
                  subtotal={subtotal}
                  isMember={isMember}
                  onApply={applyCoupon}
                  onRemove={removeCoupon}
                />
              </div>

              <aside className="am-co-summary-desktop">
                <OrderSummary
                  cartItems={cartItems}
                  subtotal={subtotal}
                  discountAmount={discountAmount}
                  deliveryCharge={deliveryCharge}
                  grandTotal={grandTotal}
                  appliedCoupon={appliedCoupon}
                  isPaying={false}
                  onPay={handlePay}
                  deliveryStatus={deliveryStatus}
                  deliveryLabel={deliveryLabel}
                />
              </aside>
            </div>
          )}

          {!isGiftMode && <SuggestedProducts />}
        </div>
      </section>

      <style>{`
        .am-co-grid {
          display: grid;
          grid-template-columns: minmax(0, 58fr) minmax(0, 40fr);
          gap: 32px;
          align-items: start;
        }
        .am-co-summary-desktop { position: sticky; top: 100px; }
        .am-co-summary-mobile { display: none; }
        @media (max-width: 900px) {
          .am-co-grid { grid-template-columns: 1fr; }
          .am-co-summary-desktop { display: none; }
          .am-co-summary-mobile { display: block; margin-bottom: 16px; }
        }
      `}</style>
    </Layout>
  );
}

function GiftRecipientsSummary({
  shipments,
  sender,
  errors,
  onChangeSender,
}: {
  shipments: Shipment[];
  sender: DeliveryDetails;
  errors: Record<string, string>;
  onChangeSender: (fields: Partial<DeliveryDetails>) => void;
}) {
  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    fontFamily: "Hanken Grotesk",
    fontSize: 14,
    background: "var(--white)",
    color: "var(--ink)",
  };
  const labelStyle: React.CSSProperties = {
    display: "block",
    fontFamily: "Hanken Grotesk",
    fontSize: 12,
    color: "var(--ink-soft)",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  };
  return (
    <div
      data-checkout-form
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 24,
        marginBottom: 16,
      }}
    >
      <h2
        style={{
          fontFamily: "Fraunces",
          fontSize: 22,
          color: "var(--ink)",
          fontWeight: 600,
          marginBottom: 6,
        }}
      >
        Gift Shipments
      </h2>
      <p
        style={{
          fontFamily: "Hanken Grotesk",
          fontSize: 13,
          color: "var(--ink-soft)",
          marginBottom: 20,
        }}
      >
        {shipments.length} recipient{shipments.length === 1 ? "" : "s"} — addresses already on file
      </p>
      <div style={{ display: "grid", gap: 12, marginBottom: 24 }}>
        {shipments.map((s, idx) => (
          <div
            key={s.recipient.id}
            style={{ padding: 14, background: "var(--mawa)", borderRadius: "var(--r)" }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 4,
              }}
            >
              <span style={{ fontFamily: "Fraunces", fontWeight: 600, color: "var(--ink)" }}>
                {idx + 1}. {s.recipient.name}
              </span>
              <span
                style={{ fontFamily: "Hanken Grotesk", fontSize: 13, color: "var(--ink-soft)" }}
              >
                ₹{s.subtotal} · {s.items.reduce((n, i) => n + i.quantity, 0)} item
                {s.items.reduce((n, i) => n + i.quantity, 0) === 1 ? "" : "s"}
              </span>
            </div>
            <div
              style={{
                fontFamily: "Hanken Grotesk",
                fontSize: 12,
                color: "var(--ink-soft)",
                lineHeight: 1.5,
              }}
            >
              {s.recipient.addressLine1}
              {s.recipient.addressLine2 ? `, ${s.recipient.addressLine2}` : ""}, {s.recipient.city},{" "}
              {s.recipient.state} - {s.recipient.pincode}
              <br />
              {s.recipient.mobile}
            </div>
          </div>
        ))}
      </div>

      <h3
        style={{
          fontFamily: "Fraunces",
          fontSize: 18,
          color: "var(--ink)",
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        Your Contact Details
      </h3>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ gridColumn: "1 / -1" }}>
          <label style={labelStyle}>Full Name</label>
          <input
            style={inputStyle}
            value={sender.fullName}
            onChange={(e) => onChangeSender({ fullName: e.target.value })}
          />
          {errors.fullName && (
            <div style={{ color: "var(--kumkum)", fontSize: 12, marginTop: 4 }}>
              {errors.fullName}
            </div>
          )}
        </div>
        <div>
          <label style={labelStyle}>Email</label>
          <input
            type="email"
            style={inputStyle}
            value={sender.email}
            onChange={(e) => onChangeSender({ email: e.target.value })}
          />
          {errors.email && (
            <div style={{ color: "var(--kumkum)", fontSize: 12, marginTop: 4 }}>{errors.email}</div>
          )}
        </div>
        <div>
          <label style={labelStyle}>Mobile</label>
          <input
            inputMode="numeric"
            style={inputStyle}
            value={sender.mobile}
            onChange={(e) =>
              onChangeSender({ mobile: e.target.value.replace(/\D/g, "").slice(0, 10) })
            }
          />
          {errors.mobile && (
            <div style={{ color: "var(--kumkum)", fontSize: 12, marginTop: 4 }}>
              {errors.mobile}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PaymentStateView({ status }: { status: "loading" | "processing" }) {
  if (status === "loading") {
    return (
      <div style={{ textAlign: "center", marginTop: 80 }}>
        <Loader2
          size={40}
          style={{ color: "var(--kumkum)", animation: "amCoSpin 0.9s linear infinite" }}
        />
        <div
          style={{
            fontFamily: "Hanken Grotesk",
            fontSize: 15,
            color: "var(--ink-soft)",
            marginTop: 14,
          }}
        >
          Preparing payment…
        </div>
        <style>{`@keyframes amCoSpin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }
  return (
    <div style={{ textAlign: "center", marginTop: 80 }}>
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 999,
          background: "var(--kumkum)",
          margin: "0 auto",
          animation: "amCoPulseRing 1.4s ease-in-out infinite",
        }}
      />
      <h2
        style={{
          fontFamily: "Fraunces",
          fontSize: 22,
          color: "var(--ink)",
          marginTop: 20,
          fontWeight: 600,
        }}
      >
        Payment confirmed! Creating your order…
      </h2>
      <p
        style={{
          fontFamily: "Hanken Grotesk",
          fontSize: 13,
          color: "var(--ink-soft)",
          fontStyle: "italic",
          marginTop: 6,
        }}
      >
        Please don't close this window
      </p>
      <style>{`
        @keyframes amCoPulseRing {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.12); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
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
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: "var(--kumkum)",
          marginBottom: 10,
        }}
      >
        <AlertCircle size={22} />
        <span style={{ fontFamily: "Fraunces", fontSize: 22, fontWeight: 600 }}>
          Something went wrong
        </span>
      </div>
      <p
        style={{
          fontFamily: "Hanken Grotesk",
          fontSize: 14,
          color: "var(--ink)",
          marginBottom: 20,
          lineHeight: 1.6,
        }}
      >
        {message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        style={{
          background: "var(--kumkum)",
          color: "#fff",
          border: "none",
          borderRadius: "var(--r)",
          padding: "10px 22px",
          fontFamily: "Fraunces",
          fontSize: 15,
          cursor: "pointer",
        }}
      >
        Try Again
      </button>
    </div>
  );
}

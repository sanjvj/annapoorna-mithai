import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Plus, Trash2, Gift, Loader2, CreditCard } from "lucide-react";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Eyebrow } from "@/components/brand";
import { useToast } from "@/components/brand/Toast";
import { useProducts } from "@/hooks/useProducts";
import { getAllVariantChoices } from "@/lib/productVariants";
import { createBulkRazorpayOrder, fulfillBulkOrder } from "@/lib/bulk-order.functions";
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
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

interface BulkProductRow {
  key: string;
  productId: string;
  variantId?: string;
  name: string;
  variant: string;
  quantity: number;
  unitPrice: number;
}

interface IncomingState {
  fromCart?: boolean;
  products?: Array<{
    id: string;
    name: string;
    variant?: string;
    quantity: number;
    price: number;
  }>;
  returnGiftPack?: {
    items: Array<{
      productId: string;
      variantId: string;
      name: string;
      image?: string;
      weightLabel: string;
      weightGrams: number;
      unitPrice: number;
    }>;
    quantity: number;
    isReturnGift: boolean;
  };
}

const OCCASIONS = [
  "Wedding",
  "Wedding / Function Return Gifts",
  "Diwali",
  "Corporate Event",
  "Birthday",
  "Return Gift",
  "Other",
];

const TIERS = [
  { range: "20–24 units", min: 20, max: 24, pct: 5, label: "Small gatherings" },
  {
    range: "25–49 units",
    min: 25,
    max: 49,
    pct: 15,
    label: "Weddings, large events",
    highlight: true,
  },
  { range: "50+ units", min: 50, max: Infinity, pct: 20, label: "Corporate, wholesale" },
];

function discountForQty(totalQty: number): number {
  for (let i = TIERS.length - 1; i >= 0; i--) {
    if (totalQty >= TIERS[i].min) return TIERS[i].pct;
  }
  return 0;
}

const detailsSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Enter a valid email").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, "Phone must be 10 digits"),
  company: z.string().trim().max(120).optional().or(z.literal("")),
});

const eventSchema = z.object({
  occasion: z.string().min(1, "Select an occasion"),
  deliveryDate: z.string().min(1, "Pick a delivery date"),
  address: z.string().trim().min(8, "Enter a delivery address").max(500),
});

export default function BulkOrderPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { show } = useToast();

  const createRzpOrder = useServerFn(createBulkRazorpayOrder);
  const fulfillOrder = useServerFn(fulfillBulkOrder);
  const incoming = (location.state as unknown as IncomingState | undefined) ?? undefined;

  const [rows, setRows] = useState<BulkProductRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [occasion, setOccasion] = useState("");
  const [isReturnGift, setIsReturnGift] = useState(false);
  const [messageCard, setMessageCard] = useState("");
  const [packaging, setPackaging] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [address, setAddress] = useState("");
  const [instructions, setInstructions] = useState("");
  const [picker, setPicker] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<{
    ref: string;
    email: string;
    paymentId?: string;
  } | null>(null);

  // Prefill from cart state or return gift pack
  useEffect(() => {
    if (incoming?.returnGiftPack && incoming.returnGiftPack.items.length > 0 && rows.length === 0) {
      const qty = Math.max(20, incoming.returnGiftPack.quantity);
      setRows(
        incoming.returnGiftPack.items.map((p, i) => ({
          key: `${p.variantId}-${i}`,
          productId: p.productId,
          variantId: p.variantId,
          name: p.name,
          variant: p.weightLabel,
          quantity: qty,
          unitPrice: p.unitPrice,
        })),
      );
      setIsReturnGift(true);
      setOccasion("Wedding / Function Return Gifts");
    } else if (incoming?.products && incoming.products.length > 0 && rows.length === 0) {
      setRows(
        incoming.products.map((p, i) => ({
          key: `${p.id}-${i}`,
          productId: p.id,
          name: p.name,
          variant: p.variant ?? "",
          quantity: Math.max(20, p.quantity),
          unitPrice: p.price,
        })),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  }, []);

  const totalQty = rows.reduce((s, r) => s + r.quantity, 0);
  const subtotal = rows.reduce((s, r) => s + r.quantity * r.unitPrice, 0);
  // Bulk discounts currently hidden as requested:
  // const discountPct = discountForQty(totalQty);
  // const discountAmt = Math.round((subtotal * discountPct) / 100);
  const discountPct = 0;
  const discountAmt = 0;
  const finalTotal = subtotal;

  const updateRow = (key: string, patch: Partial<BulkProductRow>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const removeRow = (key: string) => {
    const row = rows.find((r) => r.key === key);
    if (row && typeof window !== "undefined") {
      const ok = window.confirm("This product will be removed from your bulk request");
      if (!ok) return;
    }
    setRows((rs) => rs.filter((r) => r.key !== key));
  };

  const productOptions = useMemo(
    () =>
      products.flatMap((p) => {
        const choices = getAllVariantChoices(p).filter((v) => v.available);
        return choices.map((v) => ({
          key: `${p.id}::${v.variantId}`,
          productId: p.id,
          variantId: v.variantId,
          name: p.name,
          variant: v.label,
          unitPrice: v.price,
          type: v.type,
        }));
      }),
    [products],
  );

  const addProduct = (optionKey: string) => {
    const option = productOptions.find((x) => x.key === optionKey);
    if (!option) return;
    setRows((rs) => [
      ...rs,
      {
        key: `${option.key}-${Date.now()}`,
        productId: option.productId,
        variantId: option.variantId,
        name: option.name,
        variant: option.variant,
        quantity: 20,
        unitPrice: option.unitPrice,
      },
    ]);
    setPicker("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const dResult = detailsSchema.safeParse({ name, email, phone, company });
    if (!dResult.success) {
      for (const issue of dResult.error.issues) {
        errs[issue.path[0] as string] = issue.message;
      }
    }
    const eResult = eventSchema.safeParse({ occasion, deliveryDate, address });
    if (!eResult.success) {
      for (const issue of eResult.error.issues) {
        errs[issue.path[0] as string] = issue.message;
      }
    }
    if (rows.length === 0) errs.products = "Add at least one product";
    if (rows.some((r) => r.quantity < 20)) errs.products = "Minimum 20 units per product";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      let keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || "";
      let amount = Math.round(finalTotal * 100);
      let currency = "INR";
      let razorpayOrderId: string | undefined = undefined;

      try {
        const rzpData = await createRzpOrder({
          data: { finalTotal },
        });
        if (rzpData?.keyId) keyId = rzpData.keyId;
        if (rzpData?.amount) amount = rzpData.amount;
        if (rzpData?.currency) currency = rzpData.currency;
        if (rzpData?.razorpayOrderId) razorpayOrderId = rzpData.razorpayOrderId;
      } catch (err) {
        console.warn("Bulk order server creation fallback:", err);
      }

      // 2. Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Could not load Razorpay SDK. Please check your internet connection.");
      }

      // 3. Open Razorpay Checkout Modal
      const rzpOptions: Record<string, unknown> = {
        key: keyId,
        amount,
        currency,
        name: "Annapoorna Mithai",
        description: `Bulk Order Payment (${totalQty} units)`,
        prefill: {
          name: name.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        theme: { color: "#A21B1B" },
        modal: {
          ondismiss: () => setSubmitting(false),
        },
        handler: async (resp: any) => {
          const bulkOrderId = `#BULK-${Math.floor(100000 + Math.random() * 900000)}`;

          // Always save order to admin store immediately
          try {
            saveAdminOrder({
              id: bulkOrderId,
              paymentId: resp.razorpay_payment_id || `pay_bulk_${Date.now()}`,
              razorpayOrderId: resp.razorpay_order_id || razorpayOrderId,
              customerName: name.trim(),
              email: email.trim(),
              phone: phone.trim(),
              address,
              city: "",
              state: "",
              pincode: "",
              items: rows.map((r) => ({
                name: r.name,
                variant: r.variant,
                quantity: r.quantity,
                price: r.unitPrice,
              })),
              subtotal,
              discount: discountAmt,
              delivery: 0,
              total: finalTotal,
              status: "Paid",
              paymentStatus: "Paid",
              fulfillmentStatus: "Unfulfilled",
              deliveryStatus: "Pending",
              type: "Bulk",
              channel: "Online Store",
              date: new Date().toISOString(),
              notes: `Occasion: ${occasion}${company ? ` | Company: ${company}` : ""}`,
            });
          } catch (saveErr) {
            console.error("Bulk saveAdminOrder error:", saveErr);
          }

          try {
            setSubmitting(true);
            let fulfillment: any = null;
            try {
              fulfillment = await fulfillOrder({
                data: {
                  razorpayPaymentId: resp.razorpay_payment_id,
                  razorpayOrderId: resp.razorpay_order_id || razorpayOrderId,
                  razorpaySignature: resp.razorpay_signature,
                  name,
                  email,
                  phone,
                  company,
                  occasion,
                  isReturnGift,
                  messageCard,
                  packaging,
                  deliveryDate,
                  address,
                  instructions,
                  items: rows.map((r) => ({
                    productId: r.productId,
                    variantId: r.variantId,
                    name: r.name,
                    variant: r.variant,
                    quantity: r.quantity,
                    unitPrice: r.unitPrice,
                  })),
                  subtotal,
                  discountAmount: discountAmt,
                  finalTotal,
                },
              });
            } catch (fErr) {
              console.warn("Fulfill bulk order server fn warning/fallback:", fErr);
            }

            setSubmitted({
              ref: fulfillment?.shopifyOrderId || fulfillment?.ref || bulkOrderId,
              email,
              paymentId: resp.razorpay_payment_id,
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          } catch (fulfillErr: any) {
            console.error("Bulk order fulfillment error:", fulfillErr);
            setSubmitted({
              ref: bulkOrderId,
              email,
              paymentId: resp.razorpay_payment_id,
            });
          } finally {
            setSubmitting(false);
          }
        },
      };

      if (razorpayOrderId) {
        rzpOptions.order_id = razorpayOrderId;
      }

      const rzp = new window.Razorpay(rzpOptions);
      rzp.open();
    } catch (err: any) {
      console.error("Bulk order submit error:", err);
      show(err?.message || "Error starting payment. Please try again.");
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Layout>
        <section
          style={{
            maxWidth: 640,
            margin: "0 auto",
            padding: "100px var(--pad)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 88,
              height: 88,
              borderRadius: 999,
              background: "#eef6ec",
              color: "#2f7d3a",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 22px",
            }}
          >
            <CheckCircle2 size={48} />
          </div>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 36,
              fontWeight: 600,
              color: "var(--ink)",
            }}
          >
            Bulk Order Placed Successfully!
          </h1>
          <p style={{ color: "var(--ink-soft)", marginTop: 12, fontSize: 15, lineHeight: 1.6 }}>
            Your payment has been received and order confirmation was sent to{" "}
            <strong style={{ color: "var(--ink)" }}>{submitted.email}</strong>.
          </p>
          <div
            style={{
              marginTop: 18,
              display: "inline-flex",
              flexDirection: "column",
              gap: 6,
              background: "var(--mawa)",
              color: "var(--ink)",
              padding: "14px 22px",
              borderRadius: 16,
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            <div>Shopify Order ID: {submitted.ref}</div>
            {submitted.paymentId && (
              <div style={{ fontSize: 12, color: "var(--ink-soft)", fontWeight: 500 }}>
                Razorpay Payment ID: {submitted.paymentId}
              </div>
            )}
          </div>
          <p style={{ color: "var(--ink-soft)", marginTop: 22, fontSize: 14 }}>
            Need help? Call us at{" "}
            <a href="tel:+919600200484" style={{ color: "var(--kumkum)", fontWeight: 600 }}>
              +91 96002 00484
            </a>
          </p>
          <Link
            to="/"
            style={{
              display: "inline-block",
              marginTop: 28,
              padding: "14px 28px",
              borderRadius: 999,
              background: "var(--kumkum)",
              color: "#fff",
              fontWeight: 700,
              textDecoration: "none",
            }}
          >
            Return to Home
          </Link>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Hero */}
      <section
        style={{
          background: "linear-gradient(135deg, #A21B1B, #7A1212)",
          color: "var(--mawa)",
          padding: "clamp(60px, 9vw, 110px) var(--pad)",
        }}
      >
        <div style={{ maxWidth: "var(--maxw)", margin: "0 auto", textAlign: "center" }}>
          <div
            style={{
              color: "var(--gold-soft)",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
            }}
          >
            For Events & Celebrations
          </div>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              color: "#fff",
              fontSize: "clamp(36px, 6vw, 60px)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              lineHeight: 1.05,
              margin: "16px auto 18px",
              maxWidth: 820,
            }}
          >
            Bulk Orders — Sweet savings for bigger occasions
          </h1>
          <p
            style={{
              color: "rgba(251,244,230,0.85)",
              fontSize: "clamp(15px, 1.6vw, 18px)",
              maxWidth: 680,
              margin: "0 auto",
              lineHeight: 1.6,
            }}
          >
            Order 20+ units of any product and enjoy exclusive bulk pricing. Perfect for weddings,
            corporate gifting, Diwali, and return gifts.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 18,
              marginTop: 28,
              flexWrap: "wrap",
              fontSize: 13.5,
              color: "var(--mawa)",
            }}
          >
            <span>✓ Custom packaging</span>
            {/* <span>✓ Bulk discounts</span> */}
            <span>✓ Pan India delivery</span>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: 960, margin: "0 auto", padding: "48px var(--pad) 80px" }}>
        {incoming?.returnGiftPack && incoming.returnGiftPack.items.length > 0 && (
          <div
            style={{
              background: "var(--rosewater)",
              borderLeft: "4px solid var(--kumkum)",
              borderRadius: "var(--r)",
              padding: "16px 20px",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 18,
                color: "var(--ink)",
                marginBottom: 6,
              }}
            >
              Return Gift Pack Summary · {incoming.returnGiftPack.items.length} items ·{" "}
              {incoming.returnGiftPack.quantity} packs
            </div>
            <ul
              style={{
                margin: "6px 0 8px 18px",
                padding: 0,
                color: "var(--ink-soft)",
                fontSize: 14,
                lineHeight: 1.6,
              }}
            >
              {incoming.returnGiftPack.items.map((it) => (
                <li key={it.variantId}>
                  {it.name} — {it.weightLabel}
                </li>
              ))}
            </ul>
            <div style={{ fontSize: 12, color: "var(--ink-soft)", fontStyle: "italic" }}>
              Pack contents are set. You can adjust the number of packs below.
            </div>
          </div>
        )}
        {/* Discount table hidden as of now
        <div style={{ background: "var(--white)", border: "1px solid var(--line)", borderRadius: "var(--r-lg)", padding: 32 }}>
          <h2 style={{ fontFamily: "var(--font-serif)", fontSize: 26, fontWeight: 600, color: "var(--ink)", marginBottom: 18 }}>Our Bulk Pricing Tiers</h2>
          <div style={{ overflow: "hidden", border: "1px solid var(--line)", borderRadius: "var(--r)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 2fr", background: "var(--mawa-2)", padding: "12px 16px", fontSize: 13, fontWeight: 700, color: "var(--ink)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
              <span>Quantity</span><span>Discount</span><span>Best For</span>
            </div>
            {TIERS.map((t, i) => (
              <div key={t.range} style={{
                display: "grid",
                gridTemplateColumns: "1.2fr 1fr 2fr",
                padding: "14px 16px",
                background: t.highlight ? "var(--rosewater, #FBEEEC)" : i % 2 === 0 ? "var(--white)" : "rgba(0,0,0,0.015)",
                borderTop: "1px solid var(--line)",
                borderLeft: t.highlight ? "3px solid var(--kumkum)" : "3px solid transparent",
                fontSize: 14,
                color: "var(--ink)",
                alignItems: "center",
              }}>
                <span style={{ fontWeight: 600 }}>{t.range}</span>
                <span style={{ fontWeight: 700, color: "var(--kumkum)" }}>{t.pct}% off</span>
                <span style={{ color: "var(--ink-soft)" }}>{t.label}</span>
              </div>
            ))}
          </div>
        </div>
        */}

        {/* Form */}
        <form
          onSubmit={submit}
          style={{
            background: "var(--white)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r-lg)",
            padding: 32,
            marginTop: 24,
            display: "flex",
            flexDirection: "column",
            gap: 32,
          }}
        >
          {/* Your details */}
          <div>
            <SectionTitle>Your Details</SectionTitle>
            <div style={grid2}>
              <Field label="Full Name *" error={errors.name}>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  style={inputStyle}
                />
              </Field>
              <Field label="Email *" error={errors.email}>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  maxLength={120}
                  style={inputStyle}
                />
              </Field>
              <Field label="Phone (10 digits) *" error={errors.phone}>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  inputMode="numeric"
                  style={inputStyle}
                />
              </Field>
              <Field label="Company / Organisation">
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  maxLength={120}
                  style={inputStyle}
                />
              </Field>
            </div>
          </div>

          {/* Order details */}
          <div>
            <SectionTitle>Order Details</SectionTitle>
            {incoming?.fromCart && rows.length > 0 && (
              <div
                style={{
                  background: "var(--mawa)",
                  border: "1px solid var(--gold-soft)",
                  borderRadius: "var(--r)",
                  padding: "10px 14px",
                  fontSize: 13,
                  color: "var(--ink)",
                  marginBottom: 12,
                }}
              >
                ✨ We've pre-filled your bulk order from your cart. Edit quantities or add more
                below.
              </div>
            )}

            <div
              className="am-bulk-rows"
              style={{
                border: "1px solid var(--line)",
                borderRadius: "var(--r)",
                overflow: "hidden",
              }}
            >
              <div
                className="am-bulk-thead"
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr 1fr 40px",
                  padding: "10px 14px",
                  background: "var(--mawa-2)",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--ink-soft)",
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                <span>Product</span>
                <span>Qty</span>
                <span>Unit ₹</span>
                <span>Total</span>
                <span></span>
              </div>
              {rows.length === 0 ? (
                <div
                  style={{
                    padding: 24,
                    textAlign: "center",
                    color: "var(--ink-soft)",
                    fontSize: 14,
                  }}
                >
                  No products yet — add one below.
                </div>
              ) : (
                rows.map((r) => (
                  <div
                    key={r.key}
                    className="am-bulk-row"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "2fr 1fr 1fr 1fr 40px",
                      padding: "12px 14px",
                      borderTop: "1px solid var(--line)",
                      alignItems: "center",
                      fontSize: 14,
                      gap: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: "var(--ink)" }}>{r.name}</div>
                      {r.variant && (
                        <div style={{ fontSize: 12, color: "var(--ink-soft)" }}>{r.variant}</div>
                      )}
                    </div>
                    <label
                      className="am-bulk-mobile-label"
                      style={{
                        display: "none",
                        fontSize: 12,
                        color: "var(--ink-soft)",
                        fontWeight: 600,
                      }}
                    >
                      Qty
                    </label>
                    <input
                      type="number"
                      min={20}
                      value={r.quantity}
                      onChange={(e) =>
                        updateRow(r.key, {
                          quantity: Math.max(20, parseInt(e.target.value, 10) || 20),
                        })
                      }
                      style={{ ...inputStyle, padding: "6px 10px" }}
                    />
                    <span>
                      <span className="am-bulk-mobile-label" style={{ display: "none" }}>
                        Unit:{" "}
                      </span>
                      ₹{r.unitPrice}
                    </span>
                    <span style={{ fontWeight: 700 }}>
                      <span className="am-bulk-mobile-label" style={{ display: "none" }}>
                        Total:{" "}
                      </span>
                      ₹{r.unitPrice * r.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeRow(r.key)}
                      aria-label="Remove"
                      className="am-bulk-remove"
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--ink-soft)",
                        justifySelf: "end",
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add product */}
            <div
              style={{
                display: "flex",
                gap: 8,
                marginTop: 12,
                alignItems: "center",
                flexWrap: "wrap",
              }}
            >
              <select
                value={picker}
                onChange={(e) => setPicker(e.target.value)}
                style={{ ...inputStyle, flex: 1 }}
              >
                <option value="">Select a product to add…</option>
                {productOptions.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.name} — {p.variant} — ₹{p.unitPrice}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => picker && addProduct(picker)}
                disabled={!picker}
                style={{
                  padding: "10px 16px",
                  borderRadius: 10,
                  background: "var(--ink)",
                  color: "var(--mawa)",
                  border: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  cursor: picker ? "pointer" : "not-allowed",
                  display: "inline-flex",
                  gap: 6,
                  alignItems: "center",
                  opacity: picker ? 1 : 0.5,
                }}
              >
                <Plus size={14} /> Add Product
              </button>
            </div>
            {errors.products && <div style={errorStyle}>{errors.products}</div>}

            {/* Totals */}
            {rows.length > 0 && (
              <div
                style={{
                  marginTop: 18,
                  padding: 16,
                  background: "var(--mawa)",
                  borderRadius: "var(--r)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  fontSize: 14,
                }}
              >
                <Row label={`Subtotal (${totalQty} units)`} value={`₹${subtotal}`} />
                {/* <Row label={`Bulk discount${discountPct > 0 ? ` (${discountPct}%)` : ""}`} value={`-₹${discountAmt}`} color="#2f7d3a" /> */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingTop: 8,
                    borderTop: "1px solid var(--line)",
                    marginTop: 4,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Total</span>
                  <span style={{ fontFamily: "var(--font-serif)", fontSize: 22, fontWeight: 700 }}>
                    ₹{finalTotal}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Event details */}
          <div>
            <SectionTitle>Event Details</SectionTitle>
            <div style={grid2}>
              <Field label="Occasion *" error={errors.occasion}>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select an occasion</option>
                  {OCCASIONS.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </Field>
              <Field
                label={`Preferred Delivery Date * (min ${minDate})`}
                error={errors.deliveryDate}
              >
                <input
                  type="date"
                  value={deliveryDate}
                  min={minDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  style={inputStyle}
                />
              </Field>
            </div>

            <div
              style={{
                marginTop: 14,
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 14,
                color: "var(--ink)",
              }}
            >
              <label
                style={{ display: "inline-flex", gap: 8, alignItems: "center", cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  checked={isReturnGift}
                  onChange={(e) => setIsReturnGift(e.target.checked)}
                  style={{ accentColor: "var(--kumkum)" }}
                />
                Is this a return gift?
              </label>
            </div>

            {isReturnGift && (
              <div style={{ ...grid2, marginTop: 12 }}>
                <Field label="Message card text (max 100 chars)">
                  <textarea
                    value={messageCard}
                    maxLength={100}
                    onChange={(e) => setMessageCard(e.target.value)}
                    rows={2}
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                </Field>
                <Field label="Custom packaging preference">
                  <input
                    value={packaging}
                    onChange={(e) => setPackaging(e.target.value)}
                    maxLength={120}
                    style={inputStyle}
                  />
                </Field>
              </div>
            )}

            <div style={{ marginTop: 14 }}>
              <Field label="Delivery Address *" error={errors.address}>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  maxLength={500}
                  style={{ ...inputStyle, resize: "vertical" }}
                  placeholder="Full address with pincode"
                />
              </Field>
            </div>

            <div style={{ marginTop: 14 }}>
              <Field label="Special Instructions">
                <textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={2}
                  maxLength={500}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </Field>
            </div>
          </div>

          {/* Payment info */}
          <div
            style={{
              background: "var(--mawa-2)",
              border: "1px solid var(--gold-soft)",
              borderRadius: "var(--r)",
              padding: 18,
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 10,
                background: "var(--kumkum)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <CreditCard size={20} />
            </div>
            <div style={{ fontSize: 13.5, color: "var(--ink)" }}>
              <div style={{ fontWeight: 700 }}>Direct Payment via Razorpay</div>
              <div style={{ color: "var(--ink-soft)", marginTop: 2 }}>
                Instant confirmation. All major cards, UPI, NetBanking & Wallets accepted.
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={rows.length === 0 || submitting}
              style={{
                padding: "16px 22px",
                borderRadius: 999,
                background: "var(--kumkum)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 16,
                border: "none",
                cursor: rows.length === 0 || submitting ? "not-allowed" : "pointer",
                opacity: rows.length === 0 || submitting ? 0.6 : 1,
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Processing Payment…
                </>
              ) : (
                <>
                  <CreditCard size={18} /> Pay &amp; Place Bulk Order — ₹{finalTotal}
                </>
              )}
            </button>
            {rows.length === 0 && (
              <div style={{ ...errorStyle, marginTop: 8, textAlign: "center" }}>
                Please add at least one product
              </div>
            )}
          </div>
        </form>
      </section>

      <style>{`
        @media (max-width: 720px) {
          .am-bulk-grid2 { grid-template-columns: 1fr !important; }
          .am-bulk-thead { display: none !important; }
          .am-bulk-row {
            display: flex !important;
            flex-direction: column;
            align-items: stretch !important;
            background: var(--white);
            border-radius: var(--r);
            margin: 8px;
            border: 1px solid var(--line);
            position: relative;
          }
          .am-bulk-row .am-bulk-mobile-label { display: inline !important; }
          .am-bulk-row .am-bulk-remove { position: absolute; top: 8px; right: 8px; }
        }
      `}</style>
    </Layout>
  );
}

const grid2: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 14,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 10,
  padding: "10px 14px",
  fontSize: 14,
  background: "var(--white)",
  color: "var(--ink)",
  outline: "none",
  fontFamily: "inherit",
};

const errorStyle: React.CSSProperties = { color: "var(--kumkum)", fontSize: 12, marginTop: 6 };

const radioRow: React.CSSProperties = {
  display: "flex",
  gap: 10,
  alignItems: "flex-start",
  padding: "12px 14px",
  border: "1px solid var(--line)",
  borderRadius: "var(--r)",
  cursor: "pointer",
  fontSize: 14,
  color: "var(--ink)",
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Eyebrow label={String(children)} />;
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        fontSize: 13,
        color: "var(--ink-soft)",
        fontWeight: 600,
      }}
    >
      <span>{label}</span>
      {children}
      {error && <span style={errorStyle}>{error}</span>}
    </label>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ color: "var(--ink-soft)" }}>{label}</span>
      <span style={{ fontWeight: 600, color: color ?? "var(--ink)" }}>{value}</span>
    </div>
  );
}

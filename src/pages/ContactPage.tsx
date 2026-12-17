import { useState } from "react";
import { z } from "zod";
import { MapPin, Phone, Mail, Clock, ChevronDown } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { Eyebrow } from "@/components/brand";
import { useToast } from "@/components/brand/Toast";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80),
  email: z.string().trim().email("Invalid email address").max(255),
  subject: z.string().trim().min(2, "Please enter a subject").max(120),
  message: z.string().trim().min(20, "Message must be at least 20 characters").max(1000),
});
type Data = z.infer<typeof schema>;

const FAQS = [
  {
    q: "Do you ship across India?",
    a: "Yes — we ship pan-India through our partners. Most metros receive orders within 3–5 days; remote pincodes may take a day or two longer.",
  },
  {
    q: "How fresh are the products?",
    a: "Every batch is made to order and dispatched within 24 hours. Most sweets stay fresh for 7–10 days at room temperature; some up to 21 days refrigerated.",
  },
  {
    q: "Can I customise a gift box?",
    a: "Absolutely. For orders of 5+ boxes, write to us with your preferences and we'll build a bespoke selection.",
  },
  {
    q: "What is your return policy?",
    a: "Because our products are perishable, we don't accept returns. If anything's not right with your order, reach out within 24 hours and we'll make it good.",
  },
  {
    q: "Do you offer bulk discounts?",
    a: "Yes — corporate and bulk orders of 50+ boxes qualify for tiered discounts. Use the bulk request form on our Gifting page.",
  },
];

const INFO = [
  {
    icon: <MapPin size={18} />,
    title: "Address",
    lines: ["12/2, Ram Nagar, Bypass Road,", "Near Aparna Tower, Madurai, TN 625016"],
  },
  {
    icon: <Phone size={18} />,
    title: "Phone",
    lines: ["+91 96002 00484", "Mon–Sun 8:00 am – 10:40 pm"],
  },
  { icon: <Mail size={18} />, title: "Email", lines: ["hello@annapoornamithai.com"] },
  { icon: <Clock size={18} />, title: "Hours", lines: ["Mon–Sun: 8:00 am – 10:40 pm"] },
];

export default function ContactPage() {
  const { show } = useToast();
  const [form, setForm] = useState<Partial<Data>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) {
      const errs: Partial<Record<keyof Data, string>> = {};
      for (const i of r.error.issues) {
        const k = i.path[0] as keyof Data;
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    setForm({});
    show("Message sent — we'll be in touch within 24 hours");
  };

  const update = (k: keyof Data, v: string) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  return (
    <Layout>
      <section
        style={{
          maxWidth: "var(--maxw)",
          margin: "0 auto",
          padding: "clamp(40px, 6vw, 80px) var(--pad)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <Eyebrow label="Get in touch" />
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(32px, 5vw, 52px)",
              fontWeight: 600,
              letterSpacing: "-0.025em",
              color: "var(--ink)",
              marginTop: 12,
            }}
          >
            We'd love to hear from you
          </h1>
        </div>

        <div className="am-contact-grid">
          {/* Form */}
          <form
            onSubmit={onSubmit}
            noValidate
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-lg)",
              padding: 36,
            }}
          >
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 24,
                fontWeight: 600,
                color: "var(--ink)",
                marginBottom: 22,
              }}
            >
              Send us a message
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <Field label="Full Name" err={errors.name}>
                <input
                  type="text"
                  value={form.name ?? ""}
                  onChange={(e) => update("name", e.target.value)}
                  maxLength={80}
                  style={inp(!!errors.name)}
                />
              </Field>
              <Field label="Email" err={errors.email}>
                <input
                  type="email"
                  value={form.email ?? ""}
                  onChange={(e) => update("email", e.target.value)}
                  maxLength={255}
                  style={inp(!!errors.email)}
                />
              </Field>
              <Field label="Subject" err={errors.subject}>
                <input
                  type="text"
                  value={form.subject ?? ""}
                  onChange={(e) => update("subject", e.target.value)}
                  maxLength={120}
                  style={inp(!!errors.subject)}
                />
              </Field>
              <Field label="Message" err={errors.message}>
                <textarea
                  value={form.message ?? ""}
                  onChange={(e) => update("message", e.target.value)}
                  rows={5}
                  maxLength={1000}
                  style={{ ...inp(!!errors.message), resize: "vertical" }}
                />
              </Field>
              <button
                type="submit"
                style={{
                  marginTop: 6,
                  width: "100%",
                  padding: "14px 22px",
                  borderRadius: 999,
                  border: "none",
                  background: "var(--kumkum)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                Send Message
              </button>
            </div>
          </form>

          {/* Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {INFO.map((c) => (
              <div
                key={c.title}
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r)",
                  padding: 20,
                  display: "flex",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 999,
                    background: "var(--rosewater)",
                    color: "var(--kumkum)",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {c.icon}
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: "var(--ink)",
                      marginBottom: 4,
                    }}
                  >
                    {c.title}
                  </div>
                  {c.lines.map((l) => (
                    <div
                      key={l}
                      style={{ fontSize: 13.5, color: "var(--ink-soft)", lineHeight: 1.55 }}
                    >
                      {l}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div style={{ marginTop: 80, maxWidth: 760, marginInline: "auto" }}>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(26px, 3.6vw, 34px)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "var(--ink)",
              textAlign: "center",
              marginBottom: 32,
            }}
          >
            Frequently Asked Questions
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={f.q}
                  style={{
                    background: "var(--white)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--r)",
                    overflow: "hidden",
                  }}
                >
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 14,
                      padding: "18px 22px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                      fontSize: 15,
                      fontWeight: 600,
                      color: "var(--ink)",
                    }}
                  >
                    {f.q}
                    <ChevronDown
                      size={18}
                      style={{
                        color: "var(--kumkum)",
                        transform: open ? "rotate(180deg)" : "rotate(0)",
                        transition: "transform 0.25s ease",
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  <div
                    style={{
                      maxHeight: open ? 400 : 0,
                      overflow: "hidden",
                      transition: "max-height 0.3s ease",
                    }}
                  >
                    <div
                      style={{
                        padding: "0 22px 18px",
                        fontSize: 14,
                        color: "var(--ink-soft)",
                        lineHeight: 1.7,
                      }}
                    >
                      {f.a}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <style>{`
        .am-contact-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 28px; align-items: start; }
        @media (max-width: 900px) { .am-contact-grid { grid-template-columns: 1fr; } }
      `}</style>
    </Layout>
  );
}

function Field({
  label,
  err,
  children,
}: {
  label: string;
  err?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        style={{
          fontSize: 12.5,
          fontWeight: 600,
          color: "var(--ink)",
          display: "block",
          marginBottom: 6,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
        }}
      >
        {label}
      </label>
      {children}
      {err && <div style={{ fontSize: 12, color: "var(--kumkum)", marginTop: 6 }}>{err}</div>}
    </div>
  );
}

function inp(error: boolean): React.CSSProperties {
  return {
    width: "100%",
    border: `1px solid ${error ? "var(--kumkum)" : "var(--line)"}`,
    borderRadius: 10,
    padding: "11px 14px",
    fontSize: 14,
    background: "var(--white)",
    color: "var(--ink)",
    outline: "none",
    fontFamily: "inherit",
  };
}

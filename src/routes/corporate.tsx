import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Building2, Gift, Truck, Sparkles, CheckCircle2 } from "lucide-react";
import { submitCorporateInquiry } from "@/lib/corporate.functions";

export const Route = createFileRoute("/corporate")({
  head: () => ({
    meta: [
      { title: "Corporate gifting & bulk orders — Annapoorna Mithai" },
      {
        name: "description",
        content:
          "Festive hampers, employee gifting and bulk mithai orders from Madurai's beloved sweet house. FSSAI certified, fully customisable.",
      },
      { property: "og:title", content: "Corporate gifting & bulk orders — Annapoorna Mithai" },
      {
        property: "og:description",
        content:
          "Premium handmade sweets for corporate gifting, festive hampers, and employee rewards. Custom packaging, pan-India delivery.",
      },
    ],
  }),
  component: CorporatePage,
});

function CorporatePage() {
  const fn = useServerFn(submitCorporateInquiry);
  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    employees_count: "",
    occasion: "",
    budget_range: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const mut = useMutation({
    mutationFn: () =>
      fn({
        data: {
          company_name: form.company_name,
          contact_name: form.contact_name,
          email: form.email,
          phone: form.phone || undefined,
          employees_count: form.employees_count || undefined,
          occasion: form.occasion || undefined,
          budget_range: form.budget_range || undefined,
          message: form.message || undefined,
        },
      }),
    onSuccess: () => setSubmitted(true),
  });

  return (
    <>
      <Header />
      <main style={{ background: "var(--mawa)" }}>
        {/* Hero */}
        <section
          style={{
            background: "linear-gradient(135deg, var(--kumkum), #8B1F1F)",
            color: "var(--white)",
            padding: "80px var(--pad)",
          }}
        >
          <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
            <p
              style={{
                fontSize: 12,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                opacity: 0.85,
              }}
            >
              Corporate gifting
            </p>
            <h1
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: "clamp(36px, 5vw, 56px)",
                fontWeight: 700,
                marginTop: 10,
                lineHeight: 1.1,
              }}
            >
              Gift sweetness that's remembered
            </h1>
            <p
              style={{
                marginTop: 16,
                fontSize: 17,
                opacity: 0.95,
                maxWidth: 620,
                margin: "16px auto 0",
              }}
            >
              Festive hampers, employee appreciation boxes, and client gifting — handcrafted in
              Madurai, delivered pan-India.
            </p>
            <a
              href="#inquiry"
              style={{
                display: "inline-block",
                marginTop: 28,
                padding: "14px 28px",
                background: "var(--white)",
                color: "var(--kumkum)",
                borderRadius: 999,
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Request a quote
            </a>
          </div>
        </section>

        {/* Value props */}
        <section style={{ maxWidth: "var(--maxw)", margin: "0 auto", padding: "64px var(--pad)" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 20,
            }}
          >
            {[
              {
                icon: Gift,
                title: "Custom hampers",
                desc: "Mix & match sweets, savouries, and gift items to your brand.",
              },
              {
                icon: Building2,
                title: "Branded packaging",
                desc: "Add your logo, message, or insert cards at no extra cost.",
              },
              {
                icon: Truck,
                title: "Pan-India delivery",
                desc: "Bulk shipping to multiple addresses with coordinated dispatch.",
              },
              {
                icon: Sparkles,
                title: "Festive specials",
                desc: "Diwali, Pongal, New Year — themed boxes ready 3 weeks in advance.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                style={{
                  background: "var(--white)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r)",
                  padding: 24,
                }}
              >
                <Icon size={28} style={{ color: "var(--kumkum)" }} />
                <h3 style={{ marginTop: 12, fontWeight: 700, color: "var(--ink)" }}>{title}</h3>
                <p style={{ marginTop: 6, fontSize: 14, color: "var(--ink-2)", lineHeight: 1.5 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Inquiry form */}
        <section id="inquiry" style={{ background: "var(--white)", padding: "64px var(--pad)" }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 32,
                fontWeight: 700,
                color: "var(--ink)",
                textAlign: "center",
              }}
            >
              Tell us about your order
            </h2>
            <p style={{ textAlign: "center", color: "var(--ink-2)", marginTop: 8, fontSize: 14 }}>
              We'll get back to you within 1 business day with a custom quote.
            </p>

            {submitted ? (
              <div
                style={{
                  marginTop: 32,
                  textAlign: "center",
                  padding: 36,
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r)",
                  background: "var(--mawa)",
                }}
              >
                <CheckCircle2 size={40} style={{ color: "#047857", margin: "0 auto 10px" }} />
                <h3
                  style={{
                    fontFamily: "var(--font-serif)",
                    fontSize: 22,
                    fontWeight: 700,
                    color: "var(--ink)",
                  }}
                >
                  Thank you!
                </h3>
                <p style={{ color: "var(--ink-2)", marginTop: 6 }}>
                  We've received your inquiry and will reach out shortly at{" "}
                  <strong>{form.email}</strong>.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mut.mutate();
                }}
                style={{ marginTop: 28, display: "grid", gap: 14 }}
              >
                <Grid2>
                  <Field label="Company name *">
                    <input
                      required
                      maxLength={200}
                      value={form.company_name}
                      onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                      className="am-i"
                    />
                  </Field>
                  <Field label="Your name *">
                    <input
                      required
                      maxLength={120}
                      value={form.contact_name}
                      onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                      className="am-i"
                    />
                  </Field>
                </Grid2>
                <Grid2>
                  <Field label="Email *">
                    <input
                      required
                      type="email"
                      maxLength={255}
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="am-i"
                    />
                  </Field>
                  <Field label="Phone">
                    <input
                      maxLength={20}
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="am-i"
                    />
                  </Field>
                </Grid2>
                <Grid2>
                  <Field label="Number of gifts">
                    <select
                      value={form.employees_count}
                      onChange={(e) => setForm({ ...form, employees_count: e.target.value })}
                      className="am-i"
                    >
                      <option value="">Select…</option>
                      <option>10 – 50</option>
                      <option>50 – 200</option>
                      <option>200 – 500</option>
                      <option>500 – 1000</option>
                      <option>1000+</option>
                    </select>
                  </Field>
                  <Field label="Occasion">
                    <select
                      value={form.occasion}
                      onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                      className="am-i"
                    >
                      <option value="">Select…</option>
                      <option>Diwali</option>
                      <option>New Year</option>
                      <option>Employee appreciation</option>
                      <option>Client gifting</option>
                      <option>Wedding</option>
                      <option>Other</option>
                    </select>
                  </Field>
                </Grid2>
                <Field label="Budget per box (₹)">
                  <select
                    value={form.budget_range}
                    onChange={(e) => setForm({ ...form, budget_range: e.target.value })}
                    className="am-i"
                  >
                    <option value="">Select…</option>
                    <option>₹500 – ₹1,000</option>
                    <option>₹1,000 – ₹2,500</option>
                    <option>₹2,500 – ₹5,000</option>
                    <option>₹5,000+</option>
                  </select>
                </Field>
                <Field label="Message">
                  <textarea
                    rows={4}
                    maxLength={2000}
                    placeholder="Tell us about your preferences, delivery timeline, etc."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="am-i"
                  />
                </Field>
                {mut.isError && (
                  <p style={{ color: "#b91c1c", fontSize: 13 }}>
                    Something went wrong. Please try again.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={mut.isPending}
                  style={{
                    marginTop: 6,
                    padding: "14px 24px",
                    borderRadius: 999,
                    border: "none",
                    background: "var(--kumkum)",
                    color: "var(--white)",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: 15,
                  }}
                >
                  {mut.isPending ? "Sending…" : "Send inquiry"}
                </button>
                <style>{`.am-i{width:100%;padding:11px 14px;border-radius:10px;border:1px solid var(--line);background:var(--white);font-family:inherit;font-size:14px;color:var(--ink);} .am-i:focus{outline:none;border-color:var(--kumkum);}`}</style>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Grid2({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
      className="am-corp-grid"
    >
      {children}
      <style>{`@media (max-width: 600px){.am-corp-grid{grid-template-columns:1fr !important;}}`}</style>
    </div>
  );
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        fontSize: 13,
        color: "var(--ink)",
        fontWeight: 500,
      }}
    >
      {label}
      {children}
    </label>
  );
}

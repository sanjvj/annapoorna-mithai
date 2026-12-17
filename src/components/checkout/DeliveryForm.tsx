import type { DeliveryDetails } from "@/types/checkout";

interface Props {
  details: DeliveryDetails;
  onChange: (fields: Partial<DeliveryDetails>) => void;
  errors: Record<string, string>;
}

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  maxLength,
  inputMode,
  autoComplete,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  maxLength?: number;
  inputMode?: "text" | "numeric" | "tel" | "email";
  autoComplete?: string;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label
        htmlFor={`df-${name}`}
        style={{
          fontFamily: "Hanken Grotesk, var(--font-sans)",
          fontSize: 13,
          color: "var(--ink-soft)",
        }}
      >
        {label}
      </label>
      <input
        id={`df-${name}`}
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        inputMode={inputMode}
        autoComplete={autoComplete}
        className="am-co-input"
        style={{
          width: "100%",
          padding: "11px 14px",
          border: `1px solid ${error ? "var(--kumkum)" : "var(--line)"}`,
          borderRadius: "var(--r)",
          fontFamily: "Hanken Grotesk, var(--font-sans)",
          fontSize: 14,
          color: "var(--ink)",
          background: "var(--white)",
          transition: "all 0.2s ease",
          outline: "none",
        }}
      />
      {error && (
        <span style={{ fontFamily: "Hanken Grotesk", fontSize: 12, color: "var(--kumkum)" }}>
          {error}
        </span>
      )}
    </div>
  );
}

export default function DeliveryForm({ details, onChange, errors }: Props) {
  return (
    <div
      data-checkout-form
      style={{
        background: "var(--white)",
        border: "1px solid var(--line)",
        borderRadius: "var(--r-lg)",
        padding: 28,
      }}
    >
      <h2
        style={{
          fontFamily: "Fraunces, var(--font-serif)",
          fontSize: 22,
          color: "var(--ink)",
          marginBottom: 20,
          fontWeight: 600,
        }}
      >
        Delivery Details
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="am-co-row">
          <Field
            label="Full Name"
            name="fullName"
            value={details.fullName}
            onChange={(v) => onChange({ fullName: v })}
            error={errors.fullName}
            autoComplete="name"
            placeholder="As per ID"
          />
          <Field
            label="Mobile"
            name="mobile"
            value={details.mobile}
            onChange={(v) => onChange({ mobile: v.replace(/\D/g, "").slice(0, 10) })}
            error={errors.mobile}
            inputMode="numeric"
            maxLength={10}
            autoComplete="tel"
            placeholder="10-digit number"
          />
        </div>

        <Field
          label="Email"
          name="email"
          value={details.email}
          onChange={(v) => onChange({ email: v })}
          error={errors.email}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />

        <Field
          label="Address Line 1"
          name="addressLine1"
          value={details.addressLine1}
          onChange={(v) => onChange({ addressLine1: v })}
          error={errors.addressLine1}
          autoComplete="address-line1"
          placeholder="House no, street name, area"
        />

        <Field
          label="Address Line 2"
          name="addressLine2"
          value={details.addressLine2 ?? ""}
          onChange={(v) => onChange({ addressLine2: v })}
          autoComplete="address-line2"
          placeholder="Apartment, floor, landmark (optional)"
        />

        <div className="am-co-row">
          <Field
            label="City"
            name="city"
            value={details.city}
            onChange={(v) => onChange({ city: v })}
            error={errors.city}
            autoComplete="address-level2"
          />
          <Field
            label="State"
            name="state"
            value={details.state}
            onChange={(v) => onChange({ state: v })}
            error={errors.state}
            autoComplete="address-level1"
          />
        </div>

        <Field
          label="Pincode"
          name="pincode"
          value={details.pincode}
          onChange={(v) => onChange({ pincode: v.replace(/\D/g, "").slice(0, 6) })}
          error={errors.pincode}
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          placeholder="6-digit pincode"
        />
      </div>

      <style>{`
        .am-co-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 640px) { .am-co-row { grid-template-columns: 1fr; } }
        .am-co-input:focus {
          border-color: var(--kumkum) !important;
          box-shadow: 0 0 0 3px rgba(162,27,27,0.08);
        }
        [data-checkout-form].am-co-shake { animation: amCoShake 0.4s ease; }
        @keyframes amCoShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}

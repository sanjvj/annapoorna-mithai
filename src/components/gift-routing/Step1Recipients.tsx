import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Recipient } from "@/types/giftRouting";
import RecipientCard from "./RecipientCard";

interface Props {
  recipients: Recipient[];
  addRecipient: (data: Omit<Recipient, "id">) => Recipient;
  updateRecipient: (id: string, data: Omit<Recipient, "id">) => void;
  deleteRecipient: (id: string) => void;
  onNext: () => void;
}

interface FormState {
  name: string;
  mobile: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
}

const EMPTY: FormState = {
  name: "",
  mobile: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
};

export default function Step1Recipients({
  recipients,
  addRecipient,
  updateRecipient,
  deleteRecipient,
  onNext,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setErrors({});
    setShowForm(true);
  };
  const startEdit = (r: Recipient) => {
    setEditingId(r.id);
    setForm({
      name: r.name,
      mobile: r.mobile,
      addressLine1: r.addressLine1,
      addressLine2: r.addressLine2 ?? "",
      city: r.city,
      state: r.state,
      pincode: r.pincode,
    });
    setErrors({});
    setShowForm(true);
  };

  const validate = (): boolean => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!/^\d{10}$/.test(form.mobile.trim())) e.mobile = "Enter a valid 10-digit mobile";
    if (!form.addressLine1.trim()) e.addressLine1 = "Address is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.state.trim()) e.state = "State is required";
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = "Enter a valid 6-digit pincode";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const data: Omit<Recipient, "id"> = {
      name: form.name.trim(),
      mobile: form.mobile.trim(),
      addressLine1: form.addressLine1.trim(),
      addressLine2: form.addressLine2.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim(),
    };
    if (editingId) updateRecipient(editingId, data);
    else addRecipient(data);
    toast.success("Recipient saved");
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    border: "1px solid var(--line)",
    borderRadius: "var(--r)",
    padding: "10px 14px",
    fontFamily: "var(--font-sans)",
    fontSize: 14,
    background: "var(--white)",
    color: "var(--ink)",
    outline: "none",
  };
  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 13,
    color: "var(--ink-soft)",
    marginBottom: 6,
  };
  const errStyle: React.CSSProperties = { fontSize: 12, color: "var(--kumkum)", marginTop: 4 };

  const Field = (
    key: keyof FormState,
    label: string,
    extra: React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        {...extra}
        value={form[key]}
        onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
        style={inputStyle}
        onFocus={(e) => (e.currentTarget.style.borderColor = "var(--kumkum)")}
        onBlur={(e) => (e.currentTarget.style.borderColor = "var(--line)")}
      />
      {errors[key] && <div style={errStyle}>{errors[key]}</div>}
    </div>
  );

  return (
    <div>
      <div
        className="am-step1-grid"
        style={{
          display: "grid",
          gridTemplateColumns: showForm ? "55fr 45fr" : "1fr",
          gap: 32,
          alignItems: "flex-start",
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 22,
              color: "var(--ink)",
              margin: "0 0 16px",
            }}
          >
            Your Recipients
          </h2>

          {recipients.length === 0 ? (
            <div
              style={{
                border: "2px dashed var(--line)",
                borderRadius: "var(--r-lg)",
                padding: 40,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 12 }}>🎁</div>
              <div style={{ fontFamily: "var(--font-serif)", fontSize: 18, color: "var(--ink)" }}>
                Add your first recipient
              </div>
              <div style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 4 }}>
                Tell us who should receive gifts
              </div>
              <button
                type="button"
                onClick={startAdd}
                style={{
                  marginTop: 18,
                  background: "var(--kumkum)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 999,
                  padding: "10px 22px",
                  fontFamily: "var(--font-serif)",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                + Add Person
              </button>
            </div>
          ) : (
            <div
              className="am-rc-grid"
              style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}
            >
              {recipients.map((r) => (
                <RecipientCard
                  key={r.id}
                  recipient={r}
                  onEdit={() => startEdit(r)}
                  onDelete={() => deleteRecipient(r.id)}
                />
              ))}
              <button
                type="button"
                onClick={startAdd}
                className="am-rc-add"
                style={{
                  border: "2px dashed var(--line)",
                  borderRadius: "var(--r)",
                  padding: 20,
                  background: "transparent",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  color: "var(--ink-soft)",
                  fontFamily: "var(--font-sans)",
                  fontSize: 14,
                  transition: "all 0.2s ease",
                  minHeight: 140,
                }}
              >
                <Plus size={24} />
                <span>Add Person</span>
              </button>
            </div>
          )}
        </div>

        {showForm && (
          <div
            style={{
              background: "var(--white)",
              border: "1px solid var(--line)",
              borderRadius: "var(--r-lg)",
              padding: 28,
            }}
          >
            <h3
              style={{
                fontFamily: "var(--font-serif)",
                fontSize: 22,
                color: "var(--ink)",
                margin: "0 0 18px",
              }}
            >
              {editingId ? "Edit Recipient" : "Add Recipient"}
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {Field("name", "Full Name *")}
              {Field("mobile", "Mobile Number *", {
                type: "tel",
                maxLength: 10,
                inputMode: "numeric",
              })}
              {Field("addressLine1", "Address Line 1 *")}
              {Field("addressLine2", "Apartment, floor, landmark (optional)")}
              {Field("city", "City *")}
              {Field("state", "State *")}
              {Field("pincode", "Pincode *", {
                type: "text",
                maxLength: 6,
                inputMode: "numeric",
                pattern: "[0-9]*",
              })}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
              <button
                type="button"
                onClick={handleSave}
                style={{
                  background: "var(--kumkum)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "var(--r)",
                  padding: "12px 22px",
                  fontFamily: "var(--font-serif)",
                  fontSize: 15,
                  cursor: "pointer",
                  flex: 1,
                }}
              >
                Save Recipient
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setErrors({});
                }}
                style={{
                  background: "transparent",
                  color: "var(--ink-soft)",
                  border: "1px solid var(--line)",
                  borderRadius: "var(--r)",
                  padding: "12px 22px",
                  fontFamily: "var(--font-sans)",
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginTop: 40 }}>
        <button
          type="button"
          onClick={onNext}
          disabled={recipients.length === 0}
          title={recipients.length === 0 ? "Add at least one recipient to continue" : undefined}
          className="am-magnetic"
          style={{
            width: "100%",
            padding: "16px 22px",
            borderRadius: "var(--r)",
            background: recipients.length === 0 ? "var(--mawa-2)" : "var(--kumkum)",
            color: recipients.length === 0 ? "var(--ink-soft)" : "#fff",
            border: "none",
            fontFamily: "var(--font-serif)",
            fontSize: 17,
            cursor: recipients.length === 0 ? "not-allowed" : "pointer",
          }}
        >
          Continue to Assign →
        </button>
      </div>

      <style>{`
        .am-rc-add:hover { border-color: var(--kumkum); color: var(--kumkum); }
        @media (max-width: 768px) {
          .am-step1-grid { grid-template-columns: 1fr !important; }
          .am-rc-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

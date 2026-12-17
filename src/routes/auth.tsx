import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { redeemReferral } from "@/lib/referrals.functions";
import { z } from "zod";

const REF_STORAGE_KEY = "am_pending_ref";
const search = z.object({ redirect: z.string().optional(), ref: z.string().optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => search.parse(s),
  head: () => ({
    meta: [
      { title: "Sign in or create an account — Annapoorna Mithai" },
      {
        name: "description",
        content:
          "Sign in to track orders, save addresses, manage your wishlist and unlock Mithai rewards.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect, ref } = useSearch({ from: "/auth" });
  const redeemFn = useServerFn(redeemReferral);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (ref && typeof window !== "undefined") {
      try {
        sessionStorage.setItem(REF_STORAGE_KEY, ref);
      } catch {}
      setMode("signup");
    }
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: redirect || "/account", replace: true });
    });
  }, [navigate, redirect, ref]);

  async function tryRedeemPendingReferral() {
    if (typeof window === "undefined") return;
    const code = sessionStorage.getItem(REF_STORAGE_KEY);
    if (!code) return;
    try {
      const result = await redeemFn({ data: { code } });
      if (result.ok)
        setNotice(`Welcome! You earned ${result.points_earned} Mithai Points from your referral.`);
    } catch (e) {
      console.error("referral redeem failed", e);
    } finally {
      sessionStorage.removeItem(REF_STORAGE_KEY);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/account",
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        setNotice("Check your email to confirm your account.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await tryRedeemPendingReferral();
        navigate({ to: redirect || "/account", replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + (redirect || "/account"),
    });
    if (result.error) {
      setError(result.error instanceof Error ? result.error.message : "Google sign-in failed");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    await tryRedeemPendingReferral();
    navigate({ to: redirect || "/account", replace: true });
  }

  return (
    <>
      <Header />
      <main
        style={{ background: "var(--mawa)", minHeight: "calc(100vh - 74px)", padding: "60px 16px" }}
      >
        <div
          style={{
            maxWidth: 440,
            margin: "0 auto",
            background: "var(--white)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r)",
            padding: 32,
            boxShadow: "var(--shadow)",
          }}
        >
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 28,
              fontWeight: 700,
              color: "var(--ink)",
              marginBottom: 6,
            }}
          >
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ fontSize: 14, color: "var(--ink-2)", marginBottom: 24 }}>
            {mode === "signin"
              ? "Sign in to manage orders and rewards."
              : "Join us for orders, rewards and gifting tools."}
          </p>

          <button
            type="button"
            onClick={handleGoogle}
            disabled={busy}
            style={{
              width: "100%",
              padding: "11px 14px",
              borderRadius: 10,
              border: "1px solid var(--line)",
              background: "var(--white)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <GoogleIcon /> Continue with Google
          </button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              margin: "18px 0",
              color: "var(--ink-2)",
              fontSize: 12,
            }}
          >
            <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--line)" }} />
            OR
            <hr style={{ flex: 1, border: "none", borderTop: "1px solid var(--line)" }} />
          </div>

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            {mode === "signup" && (
              <Field label="Full name">
                <input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  maxLength={120}
                  className="am-input"
                />
              </Field>
            )}
            <Field label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={255}
                className="am-input"
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                maxLength={72}
                className="am-input"
              />
            </Field>

            {error && <p style={{ color: "#b91c1c", fontSize: 13 }}>{error}</p>}
            {notice && <p style={{ color: "#047857", fontSize: 13 }}>{notice}</p>}

            <button
              type="submit"
              disabled={busy}
              style={{
                marginTop: 6,
                padding: "12px 14px",
                borderRadius: 10,
                border: "none",
                background: "var(--kumkum)",
                color: "var(--white)",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <p style={{ marginTop: 18, fontSize: 13, textAlign: "center", color: "var(--ink-2)" }}>
            {mode === "signin" ? (
              <>
                New here?{" "}
                <button onClick={() => setMode("signup")} style={linkBtn}>
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button onClick={() => setMode("signin")} style={linkBtn}>
                  Sign in
                </button>
              </>
            )}
          </p>
          <p style={{ marginTop: 8, fontSize: 12, textAlign: "center" }}>
            <Link to="/" style={{ color: "var(--ink-2)" }}>
              ← Back to shop
            </Link>
          </p>
        </div>
      </main>
      <Footer />
      <style>{`
        .am-input { width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--white); font-family:inherit; font-size:14px; color:var(--ink); }
        .am-input:focus { outline:none; border-color:var(--kumkum); }
      `}</style>
    </>
  );
}

const linkBtn: React.CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  color: "var(--kumkum)",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "inherit",
  fontSize: 13,
};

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

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.6z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.1-4.1 1.1-3.1 0-5.8-2.1-6.7-5h-4v3.1C3.3 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.2c-.2-.7-.3-1.4-.3-2.2s.1-1.5.3-2.2V6.7h-4C.5 8.3 0 10.1 0 12s.5 3.7 1.3 5.3l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4C18 1.2 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.7l4 3.1C6.2 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}

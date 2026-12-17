import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Star, ThumbsUp } from "lucide-react";
import { listProductReviews, submitReview, voteHelpful } from "@/lib/reviews.functions";
import { useAuth } from "@/hooks/useAuth";

function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span style={{ display: "inline-flex", gap: 2, color: "#E0A60E" }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= Math.round(value) ? "#E0A60E" : "transparent"}
          stroke="#E0A60E"
        />
      ))}
    </span>
  );
}

export function ProductReviews({ productHandle }: { productHandle: string }) {
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();
  const listFn = useServerFn(listProductReviews);
  const submitFn = useServerFn(submitReview);
  const voteFn = useServerFn(voteHelpful);

  const { data } = useQuery({
    queryKey: ["reviews", productHandle],
    queryFn: () => listFn({ data: { product_handle: productHandle } }),
  });

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const submitMutation = useMutation({
    mutationFn: () =>
      submitFn({
        data: {
          product_handle: productHandle,
          rating,
          title: title || undefined,
          body: body || undefined,
        },
      }),
    onSuccess: () => {
      setShowForm(false);
      setTitle("");
      setBody("");
      qc.invalidateQueries({ queryKey: ["reviews", productHandle] });
    },
  });

  const voteMutation = useMutation({
    mutationFn: (id: string) => voteFn({ data: { review_id: id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews", productHandle] }),
  });

  const reviews = data?.reviews ?? [];
  const avg = data?.avg_rating ?? 0;
  const count = data?.count ?? 0;

  return (
    <div id="reviews" style={{ marginTop: 80 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
          flexWrap: "wrap",
          marginBottom: 20,
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "clamp(26px, 3.4vw, 34px)",
              fontWeight: 600,
              letterSpacing: "-0.02em",
              color: "var(--ink)",
              marginBottom: 6,
            }}
          >
            Customer Reviews
          </h2>
          {count > 0 ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "var(--ink-2)",
                fontSize: 14,
              }}
            >
              <Stars value={avg} size={16} />
              <span>
                <strong style={{ color: "var(--ink)" }}>{avg.toFixed(1)}</strong> · {count} review
                {count === 1 ? "" : "s"}
              </span>
            </div>
          ) : (
            <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>No reviews yet — be the first.</p>
          )}
        </div>
        {isAuthenticated ? (
          <button onClick={() => setShowForm((s) => !s)} style={btnPrimary}>
            {showForm ? "Cancel" : "Write a review"}
          </button>
        ) : (
          <Link
            to="/auth"
            search={{
              redirect: typeof window !== "undefined" ? window.location.pathname : undefined,
            }}
            style={btnPrimary}
          >
            Sign in to review
          </Link>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          style={{
            background: "var(--white)",
            border: "1px solid var(--line)",
            borderRadius: "var(--r)",
            padding: 20,
            marginBottom: 24,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div>
            <label style={lbl}>Your rating</label>
            <div style={{ display: "inline-flex", gap: 4, marginTop: 4 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}
                >
                  <Star size={26} fill={n <= rating ? "#E0A60E" : "transparent"} stroke="#E0A60E" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={lbl}>Title (optional)</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              className="am-input"
            />
          </div>
          <div>
            <label style={lbl}>Your review</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={2000}
              rows={4}
              className="am-input"
            />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" disabled={submitMutation.isPending} style={btnPrimary}>
              {submitMutation.isPending ? "Posting…" : "Post review"}
            </button>
            {submitMutation.isError && (
              <span style={{ color: "#b91c1c", fontSize: 13, alignSelf: "center" }}>
                Couldn't post — try again.
              </span>
            )}
          </div>
          <style>{`.am-input { width:100%; padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--white); font-family:inherit; font-size:14px; color:var(--ink); } .am-input:focus { outline:none; border-color:var(--kumkum); }`}</style>
        </form>
      )}

      {reviews.length > 0 && (
        <div style={{ display: "grid", gap: 12 }}>
          {reviews.map((r) => (
            <article
              key={r.id}
              style={{
                background: "var(--white)",
                border: "1px solid var(--line)",
                borderRadius: "var(--r)",
                padding: 18,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Stars value={r.rating} />
                  <strong style={{ color: "var(--ink)" }}>{r.author_name ?? "Customer"}</strong>
                </div>
                <span style={{ fontSize: 12, color: "var(--ink-2)" }}>
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </div>
              {r.title && (
                <h4 style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 4 }}>{r.title}</h4>
              )}
              {r.body && (
                <p style={{ color: "var(--ink-2)", fontSize: 14, lineHeight: 1.6 }}>{r.body}</p>
              )}
              <div style={{ marginTop: 10 }}>
                <button
                  onClick={() => isAuthenticated && voteMutation.mutate(r.id)}
                  disabled={!isAuthenticated || voteMutation.isPending}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12.5,
                    color: "var(--ink-2)",
                    background: "transparent",
                    border: "1px solid var(--line)",
                    borderRadius: 999,
                    padding: "4px 10px",
                    cursor: isAuthenticated ? "pointer" : "default",
                  }}
                >
                  <ThumbsUp size={13} /> Helpful{r.helpful_count > 0 ? ` · ${r.helpful_count}` : ""}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

const btnPrimary: React.CSSProperties = {
  padding: "10px 16px",
  borderRadius: 999,
  background: "var(--kumkum)",
  color: "var(--white)",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
  textDecoration: "none",
  fontSize: 14,
  display: "inline-block",
};
const lbl: React.CSSProperties = { fontSize: 13, fontWeight: 600, color: "var(--ink)" };

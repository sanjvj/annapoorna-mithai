import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { CartProvider } from "../context/CartContext";
import { ToastProvider } from "../components/brand/Toast";
import { PageLoader } from "../components/PageLoader";
import { useCartSync } from "../hooks/useCartSync";
import { registerSW } from "../lib/registerSW";
import { initAnalytics } from "../lib/firebase";

import { GlobalEffects } from "../components/GlobalEffects";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Annapoorna Mithai — Handmade sweets, savouries & gifting from Madurai" },
      {
        name: "description",
        content:
          "Pure sweets, crisp savouries and honest healthy snacks, handmade in Madurai since 2016. FSSAI-certified, no added colours, express shipping across India.",
      },
      { name: "author", content: "Annapoorna Mithai" },
      { name: "theme-color", content: "#A21B1B" },
      { property: "og:title", content: "Annapoorna Mithai — Handmade sweets from Madurai" },
      {
        property: "og:description",
        content:
          "Pure sweets, crisp savouries and honest healthy snacks. FSSAI-certified, handmade since 2016.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Annapoorna Mithai" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Annapoorna Mithai — Handmade sweets from Madurai" },
      {
        name: "twitter:description",
        content: "Pure, handmade sweets and savouries. Shipped fresh across India.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "preconnect", href: "https://cdn.shopify.com", crossOrigin: "anonymous" },
      { rel: "dns-prefetch", href: "https://18c4dp-aw.myshopify.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;0,9..144,700;0,9..144,900;1,9..144,500;1,9..144,600&family=Hanken+Grotesk:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    // Register the asset/page cache service worker (no-ops in dev & preview).
    registerSW();
    // Initialize Firebase Analytics
    initAnalytics();
    // Capture ?ref= from any landing URL so we can credit referrals after sign-up
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        const ref = params.get("ref");
        if (ref && /^[A-Z0-9]{4,16}$/i.test(ref)) {
          sessionStorage.setItem("am_pending_ref", ref.toUpperCase());
        }
      } catch {}
    }
    let cancelled = false;
    import("@/integrations/supabase/client").then(({ supabase }) => {
      if (cancelled) return;
      const { data: sub } = supabase.auth.onAuthStateChange((event) => {
        if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
        router.invalidate();
        if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
      });
      return () => sub.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
    };
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <CartSyncBoundary />
        <ToastProvider>
          <PageLoader />
          <GlobalEffects />
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </ToastProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

function CartSyncBoundary() {
  useCartSync();
  return null;
}

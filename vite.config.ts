// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { VitePWA } from "vite-plugin-pwa";

// Bump on every build so runtime cache names are unique per deploy. Old caches
// from previous deploys are deleted on SW activation by /cache-cleanup.js.
const CACHE_VERSION = `v-${Date.now()}`;

// Runtime cache base names — mirrored in cache-cleanup.js regex.
const RUNTIME_CACHES = {
  html: `html-pages-${CACHE_VERSION}`,
  assets: `static-assets-${CACHE_VERSION}`,
  images: `images-${CACHE_VERSION}`,
  shopify: `shopify-api-${CACHE_VERSION}`,
};

// Emits /cache-cleanup.js so the generated SW can importScripts() it and
// delete any of our runtime caches whose suffix !== current CACHE_VERSION.
const swCacheCleanupPlugin = {
  name: "sw-cache-cleanup-emit",
  apply: "build" as const,
  generateBundle() {
    // @ts-expect-error rollup plugin context at build time
    this.emitFile({
      type: "asset",
      fileName: "cache-cleanup.js",
      source: `// Auto-generated. Deletes runtime caches from previous deploys.
const CURRENT_VERSION = ${JSON.stringify(CACHE_VERSION)};
const OUR_CACHE_RE = /^(?:html-pages|static-assets|images|shopify-api)-v-\\d+$/;
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => {
        if (OUR_CACHE_RE.test(key) && !key.endsWith(CURRENT_VERSION)) {
          return caches.delete(key);
        }
        return undefined;
      }));
    } catch {}
  })());
});
`,
    });
  },
};

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [
      swCacheCleanupPlugin,
      VitePWA({
        registerType: "autoUpdate",
        injectRegister: null,
        filename: "sw.js",
        devOptions: { enabled: false },
        workbox: {
          // Drop outdated precache entries (hashed JS/CSS) on activation.
          cleanupOutdatedCaches: true,
          // Take over open tabs as soon as a new SW activates so new
          // assets/version are used without a manual reload.
          clientsClaim: true,
          skipWaiting: true,
          importScripts: ["/cache-cleanup.js"],
          navigateFallbackDenylist: [/^\/~oauth/, /^\/api\//],
          globPatterns: ["**/*.{js,css,html,woff,woff2,ttf,svg,png,jpg,jpeg,webp,avif,ico}"],
          runtimeCaching: [
            // HTML navigations — always try network first so deploys roll out immediately.
            {
              urlPattern: ({ request }) => request.mode === "navigate",
              handler: "NetworkFirst",
              options: {
                cacheName: RUNTIME_CACHES.html,
                networkTimeoutSeconds: 3,
                expiration: { maxEntries: 32, maxAgeSeconds: 60 * 60 * 24 },
              },
            },
            // Same-origin hashed JS / CSS / fonts — long-lived.
            {
              urlPattern: ({ url, sameOrigin }) =>
                sameOrigin && /\.(?:js|css|woff2?|ttf|otf)$/i.test(url.pathname),
              handler: "CacheFirst",
              options: {
                cacheName: RUNTIME_CACHES.assets,
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            // Images: same-origin + Shopify CDN.
            {
              urlPattern: ({ url, request }) =>
                request.destination === "image" &&
                (url.origin === self.location.origin || url.hostname === "cdn.shopify.com"),
              handler: "CacheFirst",
              options: {
                cacheName: RUNTIME_CACHES.images,
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            // Shopify Storefront GraphQL — stale-while-revalidate so repeat loads
            // are instant and refresh in the background.
            {
              urlPattern: ({ url }) =>
                url.hostname.endsWith(".myshopify.com") && url.pathname.includes("/api/"),
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: RUNTIME_CACHES.shopify,
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 5 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ],
  },
});

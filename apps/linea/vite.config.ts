import path from "node:path";
import { fileURLToPath } from "node:url";
import { getCheckoutOrigin } from "@commercengine/checkout";
import { isProductionDeployment } from "@commercengine/seo";
import { createStorefront, Environment } from "@commercengine/storefront";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, loadEnv, type Plugin } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Warms the two origins a first page load calls before anything else: the Commerce Engine API and
 * the Hosted Checkout iframe. Both are per environment (and checkout per store), so they are built
 * from the env here instead of hard-coded in index.html. Nothing is injected when no store is
 * configured.
 */
function commercePreconnect(mode: string): Plugin {
  return {
    name: "commerce-preconnect",
    transformIndexHtml() {
      const env = loadEnv(mode, __dirname, "VITE_");
      if (!env.VITE_STORE_ID) return;
      // The same config and staging rule as src/lib/storefront.ts, so the warmed origins are the
      // ones the app calls. The API origin is the SDK's own base URL rather than a copy of it.
      const staging = env.VITE_CE_ENV !== "production";
      const apiOrigin = new URL(
        createStorefront({
          storeId: env.VITE_STORE_ID,
          apiKey: env.VITE_API_KEY,
          environment: staging ? Environment.Staging : Environment.Production,
        })
          .public()
          .catalog.getBaseUrl()
      ).origin;
      const checkoutOrigin = getCheckoutOrigin({
        storeId: env.VITE_STORE_ID,
        environment: staging ? "staging" : "production",
      });
      return [
        {
          tag: "link",
          attrs: { rel: "preconnect", href: apiOrigin, crossorigin: true },
          injectTo: "head",
        },
        { tag: "link", attrs: { rel: "dns-prefetch", href: apiOrigin }, injectTo: "head" },
        {
          tag: "link",
          attrs: { rel: "preconnect", href: checkoutOrigin, crossorigin: "anonymous" },
          injectTo: "head",
        },
        { tag: "link", attrs: { rel: "dns-prefetch", href: checkoutOrigin }, injectTo: "head" },
      ];
    },
  };
}

/**
 * Whether this build is the canonical production site. The browser has no deployment environment
 * to detect, so the build decides and hands the answer to the client SEO instance. A build counts
 * as production unless the host says it is a preview (VERCEL_ENV, Netlify CONTEXT, a Cloudflare
 * branch); a dev server and a `--mode development` build (`build:dev`) never do.
 * scripts/generate-seo-assets.mjs makes the same deployment call for `build` (it does not run for
 * `build:dev`), so robots.txt, the Markdown mirrors and every page's robots meta agree there.
 */
function isIndexableBuild(command: "build" | "serve", mode: string): boolean {
  return (
    command === "build" &&
    mode === "production" &&
    isProductionDeployment({ env: { ...process.env, NODE_ENV: "production" } })
  );
}

export default defineConfig(({ command, mode }) => ({
  define: { __SEO_INDEXABLE__: JSON.stringify(isIndexableBuild(command, mode)) },
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), commercePreconnect(mode)],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes("react-dom") ||
            id.includes("react-router-dom") ||
            id.includes("/react/")
          ) {
            return "vendor";
          }
          if (id.includes("@tanstack/react-query")) {
            return "query";
          }
        },
      },
    },
  },
}));

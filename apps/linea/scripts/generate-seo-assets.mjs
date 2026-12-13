/**
 * Emits the crawler-facing SEO surfaces into `public/` before the Vite build.
 *
 * A single-page app has no server to generate these on request, and a crawler that does not
 * execute JavaScript sees only index.html — so robots.txt, sitemap.xml, llms.txt, sitemap.md
 * and a `.md` mirror per product and category are written as real files at build time.
 */
import { fileURLToPath } from "node:url";
import { createCommerceSeo, isProductionDeployment } from "@commercengine/seo";
import { writeCommerceSeoAssets } from "@commercengine/seo/build";
import { createStorefront, Environment } from "@commercengine/storefront";
import { loadEnv, requireCredentials, requireKnownEnvironment } from "./env.mjs";

// Resolution and the credential guard live in env.mjs so this script and
// check-env.mjs cannot drift apart on which files count or how they parse.
const env = loadEnv("production");
requireCredentials(env, "production", "seo");
requireKnownEnvironment(env, "seo");

const SITE_URL = "https://linea.demo.commercengine.com";

const storefront = createStorefront({
  storeId: env.VITE_STORE_ID,
  apiKey: env.VITE_API_KEY,
  environment: env.VITE_CE_ENV === "production" ? Environment.Production : Environment.Staging,
});

const seo = createCommerceSeo({
  storefront,
  site: {
    name: "LINEA",
    url: SITE_URL,
    brandName: "LINEA",
    description: "Timeless fine jewelry, crafted to be worn every day.",
    locale: "en_US",
  },
  routes: { productBase: "/product", categoryBase: "/category" },
  // This script runs without NODE_ENV, which detection reads as "not production". A build is
  // production unless the host says it is a preview (VERCEL_ENV, Netlify CONTEXT, a Cloudflare
  // branch), so robots.txt and the Markdown mirrors agree with the pages' robots meta.
  indexable: isProductionDeployment({ env: { ...process.env, NODE_ENV: "production" } }),
});

// Resolved from this script rather than the working directory, so the files land in this app's
// public/ wherever the script is run from.
const publicDir = fileURLToPath(new URL("../public/", import.meta.url));

// Returns the number of files written: assets stream to disk one bounded batch at a
// time, so a large catalog never holds every generated Markdown body in memory.
const written = await writeCommerceSeoAssets(seo, { outDir: publicDir });
console.log(`[seo] wrote ${written} assets into public/`);

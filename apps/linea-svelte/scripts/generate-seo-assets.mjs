/**
 * Emits every SEO asset into `static/` before the build.
 *
 * adapter-static has no server, so nothing can generate these on request. Routes could emit
 * them at prerender time, but SvelteKit gives `/product/[slug]` priority over any catch-all,
 * so `/product/apex.md` would be claimed by the page route. Writing plain files sidesteps
 * routing altogether.
 */
import { fileURLToPath } from "node:url";
import { createCommerceSeo, isProductionDeployment } from "@commercengine/seo";
import { writeCommerceSeoAssets } from "@commercengine/seo/build";
import { createStorefront, Environment } from "@commercengine/storefront";
import { enrichCategory } from "../src/lib/category-copy.js";
import { loadEnv, requireCredentials } from "./env.mjs";

// Resolution and the credential guard live in env.mjs so this script and
// check-env.mjs cannot drift apart on which files count or how they parse.
const env = loadEnv("production");
requireCredentials(env, "production", "seo");

const SITE_URL = "https://linea-svelte.demo.commercengine.com";

const seo = createCommerceSeo({
  storefront: createStorefront({
    storeId: env.PUBLIC_STORE_ID,
    apiKey: env.PUBLIC_API_KEY,
    environment: env.PUBLIC_CE_ENV === "production" ? Environment.Production : Environment.Staging,
  }),
  site: {
    name: "LINEA",
    url: SITE_URL,
    brandName: "LINEA",
    description: "Timeless fine jewelry, crafted to be worn every day.",
    locale: "en_US",
  },
  routes: { productBase: "/product", categoryBase: "/category" },
  // The same fallback copy the category pages use (src/lib/category-copy.js).
  enrichCategory,
  // This script runs without NODE_ENV, which detection reads as "not production". A build is
  // production unless the host says it is a preview (VERCEL_ENV, Netlify CONTEXT, a Cloudflare
  // branch), so robots.txt and the Markdown mirrors agree with the pages' robots meta.
  indexable: isProductionDeployment({ env: { ...process.env, NODE_ENV: "production" } }),
});

// Resolved from this file, so the assets land in this app whatever the working directory.
const staticDir = fileURLToPath(new URL("../static/", import.meta.url));

// Returns the number of files written: assets stream to disk one bounded batch at a
// time, so a large catalog never holds every generated Markdown body in memory.
const written = await writeCommerceSeoAssets(seo, { outDir: staticDir });
console.log(`[seo] wrote ${written} assets into static/`);

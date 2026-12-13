/**
 * Emits every SEO asset into `static/` before the build.
 *
 * This deployment has no server at request time, so robots.txt, sitemap.xml, llms.txt,
 * sitemap.md and a `.md` mirror per product and category are written as real files. Routes
 * would not work: a framework router gives `/product/[slug]` priority over any catch-all, so
 * `/product/x.md` would be claimed by the page route.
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

const seo = createCommerceSeo({
  storefront: createStorefront({
    storeId: env.PUBLIC_STORE_ID,
    apiKey: env.PUBLIC_API_KEY,
    environment: env.PUBLIC_CE_ENV === "production" ? Environment.Production : Environment.Staging,
  }),
  site: {
    name: "Little Things",
    url: "https://little-things-svelte.demo.commercengine.com",
    brandName: "Little Things",
    description: "Small-batch goods, made to last.",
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

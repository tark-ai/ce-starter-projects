import { createCommerceSeo } from "@commercengine/seo";
import { enrichCategory } from "#lib/category-copy.js";
import { commerceSeo } from "#lib/commerce-seo.config.js";
import { serverStorefront } from "#lib/server/storefront.js";

/** Server-bound: holds a storefront client. Client code imports `#lib/commerce-seo.config`. */
export const seo = createCommerceSeo({
  ...commerceSeo,
  storefront: serverStorefront,
  // The catalog's categories carry no copy of their own; keep the storefront's description.
  // Shared with scripts/generate-seo-assets.mjs, so the Markdown mirrors match the pages.
  enrichCategory,
});

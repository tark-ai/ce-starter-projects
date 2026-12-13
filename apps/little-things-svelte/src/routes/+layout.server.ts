import { getCheckoutOrigin } from "@commercengine/checkout";
import { serverStorefront } from "#lib/server/storefront.js";
import { checkoutEnvironment, storefrontConfig } from "#lib/storefront-config.js";
import type { LayoutServerLoad } from "./$types";

export const prerender = true;

// Resolved here, at build time, so the layout's preconnect needs no checkout code of its own.
const checkoutOrigin = getCheckoutOrigin({
  storeId: storefrontConfig.storeId,
  environment: checkoutEnvironment,
});

export const load: LayoutServerLoad = async () => {
  try {
    const sdk = serverStorefront.publicStorefront();
    const { data } = await sdk.catalog.listCategories();
    return {
      categories: data?.categories ?? [],
      checkoutOrigin,
    };
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: surface catalog fetch failures during build/prerender
    console.error("Failed to load categories:", error);
    return { categories: [], checkoutOrigin };
  }
};

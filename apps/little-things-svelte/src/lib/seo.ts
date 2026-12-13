export const SITE_URL = "https://little-things-svelte.demo.commercengine.com";
export const SITE_NAME = "Little Things";
export const FRAMEWORK = "SvelteKit";
export const TWITTER_SITE = "@commerceengine";
export const DEFAULT_DESCRIPTION =
  "Little Things is a production-ready e-commerce starter template built with Commerce Engine and SvelteKit. A reference storefront with a tight, opinionated catalog — full catalog, cart, checkout, and search.";
// No default OG image asset ships yet; leave empty so pages don't advertise a
// 404. Product pages set their own og:image from the product image.
export const OG_IMAGE = "";

/** Category copy for pages whose catalog category has no description of its own. */
export function categoryDescription(name: string): string {
  return `Shop ${name} from ${SITE_NAME}. A tight, opinionated catalog of things worth owning.`;
}

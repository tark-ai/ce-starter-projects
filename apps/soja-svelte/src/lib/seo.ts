import { PLP_COPY } from "#lib/site-content.js";

export const SITE_URL = "https://soja-svelte.demo.commercengine.com";
export const SITE_NAME = "Soja";
export const FRAMEWORK = "SvelteKit";
export const TWITTER_SITE = "@commerceengine";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const OG_IMAGE_ALT = `${SITE_NAME} — rituals of natural skincare`;
export const DEFAULT_DESCRIPTION = `${SITE_NAME} is a production-ready e-commerce starter template built with Commerce Engine and ${FRAMEWORK}. A reference implementation for a quiet-luxury Scandinavian skincare storefront with full catalog, cart, checkout, and search.`;

/**
 * Category copy for pages whose catalog category has no description of its own: the listing
 * subtitle, the same line the page itself shows.
 */
export function categoryDescription(_name: string): string {
  return PLP_COPY.subtitle;
}

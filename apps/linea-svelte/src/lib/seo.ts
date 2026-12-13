export const SITE_URL = "https://linea-svelte.demo.commercengine.com";
export const SITE_NAME = "LINEA";
export const FRAMEWORK = "SvelteKit";
export const TWITTER_SITE = "@commerceengine";
export const DEFAULT_DESCRIPTION =
  "LINEA is a production-ready e-commerce starter template built with Commerce Engine and SvelteKit. A reference implementation featuring a minimalist jewelry storefront with full catalog, cart, checkout, and search.";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;

/** Category copy for pages whose catalog category has no description of its own. */
export function categoryDescription(name: string): string {
  return `Shop ${name} from ${SITE_NAME}. Discover our curated collection of minimalist jewelry crafted for the modern individual.`;
}

import { Environment } from "@commercengine/storefront";
import type { AstroStorefrontConfig } from "@commercengine/storefront/astro";

// Unset means staging. Any value other than "staging" or "production" throws, so a typo fails
// loudly rather than quietly picking an environment.
const ceEnv = import.meta.env.PUBLIC_CE_ENV;
if (ceEnv && ceEnv !== "staging" && ceEnv !== "production") {
  throw new Error(`PUBLIC_CE_ENV must be "staging" or "production", got "${ceEnv}"`);
}
const useStaging = ceEnv !== "production";

/**
 * The one storefront config. `./storefront` (server and build) and `./storefront-client`
 * (browser) both build their factory from it, so the two can never point at different stores.
 *
 * Browser-only callbacks (token sync with Hosted Checkout, session tracking) are added by
 * `./storefront-client` on top of this, never here: the server factory has no checkout to sync.
 */

export const storefrontConfig: AstroStorefrontConfig = {
  storeId: import.meta.env.PUBLIC_STORE_ID ?? "",
  apiKey: import.meta.env.PUBLIC_API_KEY ?? "",
  environment: useStaging ? Environment.Staging : Environment.Production,
  tokenStorageOptions: { prefix: "little_" },
};

/** Hosted Checkout names the same environment as a string. */
export const checkoutEnvironment = useStaging ? "staging" : "production";

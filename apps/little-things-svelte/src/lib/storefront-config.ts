import { Environment } from "@commercengine/storefront";
import type { SvelteKitStorefrontConfig } from "@commercengine/storefront/sveltekit";
import { PUBLIC_API_KEY, PUBLIC_CE_ENV, PUBLIC_STORE_ID } from "$env/static/public";

const useStaging = PUBLIC_CE_ENV === "staging" || !PUBLIC_CE_ENV;

/**
 * The one storefront config. The browser factory (`$lib/storefront`) and the server factory
 * (`$lib/server/storefront`) are both built from it, so the two cannot drift apart.
 */
export const storefrontConfig: SvelteKitStorefrontConfig = {
  storeId: PUBLIC_STORE_ID ?? "",
  apiKey: PUBLIC_API_KEY ?? "",
  environment: useStaging ? Environment.Staging : Environment.Production,
  tokenStorageOptions: { prefix: "little_" },
};

/** The same environment, spelled the way Hosted Checkout takes it. */
export const checkoutEnvironment = useStaging ? "staging" : "production";

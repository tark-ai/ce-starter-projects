import { createSessionChangeNotifier } from "@ce/little-things-shared/lib/session-change";
import type { CheckoutConfig } from "@commercengine/checkout";
import { Environment } from "@commercengine/storefront";
import { createNextjsStorefront } from "@commercengine/storefront/nextjs";

const storeId = process.env.NEXT_PUBLIC_STORE_ID ?? "";
const apiKey = process.env.NEXT_PUBLIC_API_KEY ?? "";
const useStaging = process.env.NEXT_PUBLIC_CE_ENV === "staging" || !process.env.NEXT_PUBLIC_CE_ENV;

/** Hosted Checkout runs against the same store and environment as the SDK. */
export const checkoutConfig = {
  storeId,
  apiKey,
  environment: useStaging ? "staging" : "production",
} satisfies Pick<CheckoutConfig, "storeId" | "apiKey" | "environment">;

const sessionChange = createSessionChangeNotifier();
/**
 * Fires when the browser session's identity changes: sign-in, sign-out, or the SDK clearing a
 * session whose refresh was definitively rejected. Session-bound state (the wishlist) resets on it.
 */
export const onSessionChange = sessionChange.subscribe;

export const storefront = createNextjsStorefront({
  storeId,
  apiKey,
  environment: useStaging ? Environment.Staging : Environment.Production,
  tokenStorageOptions: { prefix: "little_" },
  onTokensUpdated: (accessToken, refreshToken) => {
    if (typeof window !== "undefined") {
      void import("@commercengine/checkout").then(({ getCheckout }) => {
        getCheckout().updateTokens(accessToken, refreshToken);
      });
      sessionChange.update(accessToken);
    }
  },
  onTokensCleared: () => {
    if (typeof window !== "undefined") sessionChange.update(null);
  },
});

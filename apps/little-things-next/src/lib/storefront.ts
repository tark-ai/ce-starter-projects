import { createSessionChangeNotifier } from "@ce/little-things-shared/lib/session-change";
import type { CheckoutConfig } from "@commercengine/checkout";
import { Environment } from "@commercengine/storefront";
import { createNextjsStorefront } from "@commercengine/storefront/nextjs";

const storeId = process.env.NEXT_PUBLIC_STORE_ID ?? "";
const apiKey = process.env.NEXT_PUBLIC_API_KEY ?? "";
const useStaging = process.env.NEXT_PUBLIC_CE_ENV !== "production";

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
    if (typeof window === "undefined") return;
    sessionChange.update(null);
    // Checkout has no way to drop the rejected pair, so a fresh anonymous session
    // replaces it through onTokensUpdated → updateTokens. Deferred to run outside the SDK's clear.
    setTimeout(() => void storefront.bootstrap().catch(() => undefined), 0);
  },
});

// Seed the identity from storage, so the first token update for the same visitor is not
// mistaken for a session change.
if (typeof window !== "undefined") {
  void storefront
    .clientStorefront()
    .session.peekAccessToken()
    .then(sessionChange.prime, () => undefined);
}

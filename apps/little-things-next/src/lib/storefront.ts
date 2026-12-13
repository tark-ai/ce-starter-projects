import { createSessionChangeNotifier } from "@ce/little-things-shared/lib/session-change";
import type { CheckoutConfig } from "@commercengine/checkout";
import { Environment } from "@commercengine/storefront";
import { createNextjsStorefront } from "@commercengine/storefront/nextjs";

const storeId = process.env.NEXT_PUBLIC_STORE_ID ?? "";
const apiKey = process.env.NEXT_PUBLIC_API_KEY ?? "";
// Unset means staging. Any value other than "staging" or "production" throws, so a typo fails
// loudly rather than quietly picking an environment.
const ceEnv = process.env.NEXT_PUBLIC_CE_ENV;
if (ceEnv && ceEnv !== "staging" && ceEnv !== "production") {
  throw new Error(`NEXT_PUBLIC_CE_ENV must be "staging" or "production", got "${ceEnv}"`);
}
const useStaging = ceEnv !== "production";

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
    replaceClearedSession();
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

/**
 * Starts the anonymous session that replaces one storefront-sdk cleared. Until it exists, checkout
 * keeps the rejected pair, so a failure is retried after 1, 2 and 4 seconds, then reported.
 */
function replaceClearedSession(attempt = 0): void {
  setTimeout(
    () => {
      void storefront.bootstrap().catch((error: unknown) => {
        if (attempt < 3) {
          replaceClearedSession(attempt + 1);
          return;
        }
        // biome-ignore lint/suspicious/noConsole: a visitor left without a session must not go unnoticed
        console.error("Could not start a new session after the previous one was cleared:", error);
      });
    },
    attempt === 0 ? 0 : 1000 * 2 ** (attempt - 1)
  );
}

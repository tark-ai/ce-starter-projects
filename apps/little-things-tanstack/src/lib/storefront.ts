import { createSessionChangeNotifier } from "@ce/little-things-shared/lib/session-change";
import { Environment } from "@commercengine/storefront";
import {
  createTanStackStartStorefront,
  type TanStackStartStorefrontConfig,
} from "@commercengine/storefront/tanstack-start";

// Cloudflare Workers/workerd doesn't send a User-Agent by default.
// The CE API requires one, so patch global fetch on the server to inject it.
if (typeof window === "undefined") {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    if (input instanceof Request) {
      if (!input.headers.has("User-Agent")) {
        input.headers.set("User-Agent", "little-things-tanstack/1.0");
      }
      return originalFetch(input, init);
    }

    const headers = new Headers(init?.headers);
    if (!headers.has("User-Agent")) {
      headers.set("User-Agent", "little-things-tanstack/1.0");
    }

    return originalFetch(input, { ...init, headers });
  };
}

// Unset means staging. Any value other than "staging" or "production" throws, so a typo fails
// loudly rather than quietly picking an environment.
const ceEnv = import.meta.env.VITE_CE_ENV;
if (ceEnv && ceEnv !== "staging" && ceEnv !== "production") {
  throw new Error(`VITE_CE_ENV must be "staging" or "production", got "${ceEnv}"`);
}
const useStaging = ceEnv !== "production";
const environment = useStaging ? Environment.Staging : Environment.Production;

// Browser state: fed only from the guarded callbacks below, never on the server.
const sessionChange = createSessionChangeNotifier();

/**
 * Fires when the browser session changes identity: a sign-in or sign-out through checkout, or
 * storefront-sdk ending a session whose refresh the API refused. A refresh of the same session
 * does not fire it.
 */
export const onSessionChange = sessionChange.subscribe;

export const storefrontConfig = {
  storeId: import.meta.env.VITE_STORE_ID,
  apiKey: import.meta.env.VITE_API_KEY,
  environment,
  tokenStorageOptions: {
    prefix: "little_",
  },
  onTokensUpdated: (accessToken, refreshToken) => {
    if (typeof window === "undefined") return;
    // Safe before the checkout iframe is ready: the update is buffered until it can receive.
    void import("@commercengine/checkout").then(({ getCheckout }) => {
      getCheckout().updateTokens(accessToken, refreshToken);
    });
    sessionChange.update(accessToken);
  },
  onTokensCleared: () => {
    if (typeof window === "undefined") return;
    sessionChange.update(null);
    // Checkout has no way to drop the rejected pair, so a fresh anonymous session
    // replaces it through onTokensUpdated → updateTokens. Deferred to run outside the SDK's clear.
    replaceClearedSession();
  },
} satisfies TanStackStartStorefrontConfig;

export const storefront = createTanStackStartStorefront(storefrontConfig);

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

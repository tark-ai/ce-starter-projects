import { createSessionChangeNotifier } from "@ce/soja-shared/lib/session-change";
import { Environment } from "@commercengine/storefront";
import { createTanStackStartStorefront } from "@commercengine/storefront/tanstack-start";

// workerd sends no User-Agent and the CE API requires one, so patch global fetch
// on the server to inject it.
if (typeof window === "undefined") {
  const originalFetch = globalThis.fetch;
  const USER_AGENT = "soja-tanstack/1.0";

  globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    // init.headers replaces a Request's own headers, so the effective set has to
    // be derived from whichever the call actually sends.
    const headers = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined)
    );
    if (!headers.has("User-Agent")) {
      headers.set("User-Agent", USER_AGENT);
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

const sessionChange = createSessionChangeNotifier();
export const onSessionChange = sessionChange.subscribe;

export const storefrontConfig = {
  storeId: import.meta.env.VITE_STORE_ID,
  apiKey: import.meta.env.VITE_API_KEY,
  environment: useStaging ? Environment.Staging : Environment.Production,
  tokenStorageOptions: { prefix: "soja_" },
  onTokensUpdated: (accessToken: string, refreshToken: string) => {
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
};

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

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

const useStaging = import.meta.env.VITE_CE_ENV !== "production";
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
    setTimeout(() => void storefront.bootstrap().catch(() => undefined), 0);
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

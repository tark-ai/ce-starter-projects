import { createSessionChangeNotifier } from "@ce/little-things-shared/lib/session-change";
import {
  destroyCheckout as destroyCheckoutSingleton,
  getCheckout,
  initCheckout,
} from "@commercengine/checkout";
import { BrowserTokenStorage, createStorefront, Environment } from "@commercengine/storefront";

const tokenStorage = new BrowserTokenStorage("little_");
// Session-bound reads (the wishlist) subscribe through `onSessionChange`, so a list read for one
// identity is never shown for another.
const sessionChange = createSessionChangeNotifier();
void tokenStorage.getAccessToken().then(sessionChange.prime, () => undefined);

/** Production only when VITE_CE_ENV=production; anything else, unset included, is staging. */
const useStaging = import.meta.env.VITE_CE_ENV !== "production";

export const storefront = createStorefront({
  storeId: import.meta.env.VITE_STORE_ID,
  environment: useStaging ? Environment.Staging : Environment.Production,
  apiKey: import.meta.env.VITE_API_KEY,
  session: {
    tokenStorage,
    onTokensUpdated: (accessToken, refreshToken) => {
      // SDK -> checkout: keep checkout in sync when SDK tokens change. Safe before the iframe is
      // ready: checkout buffers the pair until it can deliver it.
      getCheckout().updateTokens(accessToken, refreshToken);
      sessionChange.update(accessToken);
    },
    // The SDK clears a managed session after a definitive refresh rejection. Checkout has no way to drop the rejected pair, so a fresh anonymous session
    // replaces it through onTokensUpdated → updateTokens. Deferred to run outside the SDK's clear.
    onTokensCleared: () => {
      sessionChange.update(null);
      setTimeout(() => void sdk.ensureAccessToken().catch(() => undefined), 0);
    },
  },
});

/** API-key-backed public reads (catalog, categories, search). Never creates or waits on a session. */
export const publicSdk = storefront.public();

/** Session-bound calls (the wishlist): the shopper's live anonymous or signed-in session. */
export const sdk = storefront.session();

export const onSessionChange = sessionChange.subscribe;

let agentTools: AbortController | null = null;

/**
 * Registers this storefront's WebMCP tools. A no-op in browsers without WebMCP, and safe to
 * call more than once — a previous registration is revoked first. Aborting `signal` cancels a
 * registration that is still in progress; it then rejects with `CommerceWebMcpAbortError`.
 */
export async function registerAgentTools(navigate: (url: string) => void, signal?: AbortSignal) {
  const [{ registerCommerceWebMcp }, { createHostedCheckoutBridge }, { routes, site }] =
    await Promise.all([
      import("@commercengine/ai/webmcp"),
      import("@commercengine/ai/checkout"),
      import("./commerce-seo.config"),
    ]);
  agentTools?.abort();
  agentTools = await registerCommerceWebMcp({
    storefront,
    siteUrl: site.url,
    routes,
    checkout: createHostedCheckoutBridge({ getState: () => getCheckout() }),
    navigation: { navigate },
    signal,
    // `unsupported` is the ordinary case in a browser without WebMCP.
    diagnostics: import.meta.env.DEV
      ? // biome-ignore lint/suspicious/noConsole: development diagnostic
        (event) => console.info("[commerce-ai]", event.code, event.message ?? "")
      : undefined,
  });

  return agentTools;
}

// Bumped by destroyCheckout, so an init still reading storage when its owner unmounts does not
// create an iframe after the teardown.
let checkoutEpoch = 0;

export async function initStorefront() {
  const epoch = checkoutEpoch;

  // A returning visitor's stored token may have expired: let the SDK (the token owner) refresh it
  // before checkout sees it — no request while it is still valid — so the SDK and the iframe never
  // refresh with the same refresh token. A first visit has nothing to refresh, so checkout starts
  // now and the session bootstraps alongside it; the new pair reaches the iframe through the
  // storefront config's `onTokensUpdated` → `updateTokens`, buffered until the iframe is ready.
  // Either token means a stored session: the refresh token is what a refresh would spend.
  const hasStoredSession = async () =>
    (await sdk.session.peekAccessToken()) !== null ||
    (await sdk.session.peekRefreshToken()) !== null;
  let returning = await hasStoredSession();
  if (returning) {
    try {
      await sdk.ensureAccessToken();
    } catch (error) {
      // A definitive refresh rejection ends the session (storefront-sdk clears it), which leaves
      // nothing to refresh: carry on as a first visit. Anything else is the caller's to report.
      if (await hasStoredSession()) throw error;
      returning = false;
    }
  }

  const [accessToken, refreshToken] = await Promise.all([
    sdk.session.peekAccessToken(),
    sdk.session.peekRefreshToken(),
  ]);
  if (epoch !== checkoutEpoch) return;

  initCheckout({
    storeId: import.meta.env.VITE_STORE_ID,
    apiKey: import.meta.env.VITE_API_KEY,
    environment: useStaging ? "staging" : "production",
    authMode: "provided",
    accessToken: accessToken ?? undefined,
    refreshToken: refreshToken ?? undefined,
    onTokensUpdated: ({ accessToken, refreshToken }) => {
      // checkout -> SDK: keep SDK in sync when checkout tokens change
      void sdk.setTokens(accessToken, refreshToken);
    },
  });

  if (!returning) await sdk.ensureAccessToken();
}

export function destroyCheckout() {
  checkoutEpoch += 1;
  destroyCheckoutSingleton();
}

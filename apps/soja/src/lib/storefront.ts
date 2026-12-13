import { createSessionChangeNotifier } from "@ce/soja-shared/lib/session-change";
import {
  destroyCheckout as destroyCheckoutSingleton,
  getCheckout,
  initCheckout,
} from "@commercengine/checkout";
import { BrowserTokenStorage, createStorefront, Environment } from "@commercengine/storefront";

const tokenStorage = new BrowserTokenStorage("soja_");
const sessionChange = createSessionChangeNotifier();
void tokenStorage.getAccessToken().then(sessionChange.prime, () => undefined);

// Unset means staging. Any value other than "staging" or "production" throws, so a typo fails
// loudly rather than quietly picking an environment.
const ceEnv = import.meta.env.VITE_CE_ENV;
if (ceEnv && ceEnv !== "staging" && ceEnv !== "production") {
  throw new Error(`VITE_CE_ENV must be "staging" or "production", got "${ceEnv}"`);
}
const useStaging = ceEnv !== "production";

export const storefront = createStorefront({
  storeId: import.meta.env.VITE_STORE_ID,
  environment: useStaging ? Environment.Staging : Environment.Production,
  apiKey: import.meta.env.VITE_API_KEY,
  session: {
    tokenStorage,
    onTokensUpdated: (accessToken, refreshToken) => {
      // Safe before the iframe is ready: checkout buffers the pair until it can deliver it.
      getCheckout().updateTokens(accessToken, refreshToken);
      sessionChange.update(accessToken);
    },
    // The SDK clears a managed session after a definitive refresh rejection. Checkout has no way
    // to drop the rejected pair, so a fresh anonymous session replaces it through
    // onTokensUpdated → updateTokens. Deferred to run outside the SDK's clear.
    onTokensCleared: () => {
      sessionChange.update(null);
      replaceClearedSession();
    },
  },
});

/** API-key-backed public reads (catalog, categories, search). Never creates or waits on a session. */
export const publicSdk = storefront.public();

/** Session-bound calls (the wishlist): the shopper's live anonymous or signed-in session. */
export const sdk = storefront.session();

export const onSessionChange = sessionChange.subscribe;

let initPromise: Promise<void> | null = null;
// Prevent superseded attempts from initializing checkout or clearing the current memo.
let initGeneration = 0;
let initInFlight = false;
// Hosted Checkout starts once per lifetime, not once per bootstrap attempt: a retry only has to
// establish the session, and the new token pair reaches the existing iframe via onTokensUpdated.
let checkoutStarted = false;

interface InitStorefrontOptions {
  force?: boolean;
}

let agentTools: AbortController | null = null;

/**
 * Registers this storefront's WebMCP tools. A no-op in browsers without WebMCP; the package
 * reports which happened through `diagnostics`. Safe to call more than once. Aborting `signal`
 * cancels a registration that is still in progress; it then rejects with
 * `CommerceWebMcpAbortError`.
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
    diagnostics: import.meta.env.DEV
      ? // biome-ignore lint/suspicious/noConsole: development diagnostic
        (event) => console.info("[commerce-ai]", event.code, event.message ?? "")
      : undefined,
  });
  return agentTools;
}

export function initStorefront({ force = false }: InitStorefrontOptions = {}) {
  const supersede = force && initInFlight;
  if (initPromise && !supersede) return initPromise;

  if (supersede) initGeneration += 1;

  const generation = initGeneration;
  initInFlight = true;

  initPromise = (async () => {
    if (checkoutStarted) {
      // A retry after checkout is already up: only the session is missing, and its tokens reach
      // the iframe through the storefront config's `onTokensUpdated`.
      await sdk.ensureAccessToken();
      return;
    }

    // A returning visitor's stored token may have expired: let the SDK (the token owner) refresh
    // it before checkout sees it — no request while it is still valid — so the SDK and the iframe
    // never refresh with the same refresh token. A first visit has nothing to refresh, so checkout
    // starts now and the session bootstraps alongside it; the new pair reaches the iframe through
    // `onTokensUpdated` → `updateTokens`, buffered until the iframe is ready.
    // Either token means a stored session: the refresh token is what a refresh would spend.
    const hasStoredSession = async () =>
      (await sdk.session.peekAccessToken()) !== null ||
      (await sdk.session.peekRefreshToken()) !== null;
    let returning = await hasStoredSession();
    // A definitive refresh rejection ends the session (storefront-sdk 0.17 clears it), which
    // leaves nothing to refresh: carry on as a first visit. Any other failure (offline, a 5xx)
    // is retried once after a second, then reported.
    for (let attempt = 1; returning; attempt++) {
      try {
        await sdk.ensureAccessToken();
        break;
      } catch (error) {
        if (!(await hasStoredSession())) returning = false;
        else if (attempt === 2) throw error;
        else {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          if (generation !== initGeneration) return;
        }
      }
    }

    const [accessToken, refreshToken] = await Promise.all([
      sdk.session.peekAccessToken(),
      sdk.session.peekRefreshToken(),
    ]);
    if (generation !== initGeneration) return;

    checkoutStarted = true;
    initCheckout({
      storeId: import.meta.env.VITE_STORE_ID,
      apiKey: import.meta.env.VITE_API_KEY,
      environment: useStaging ? "staging" : "production",
      authMode: "provided",
      accessToken: accessToken ?? undefined,
      refreshToken: refreshToken ?? undefined,
      onTokensUpdated: ({ accessToken, refreshToken }) => {
        void sdk.setTokens(accessToken, refreshToken);
      },
    });

    if (!returning) await sdk.ensureAccessToken();
  })().then(
    () => {
      if (generation === initGeneration) initInFlight = false;
    },
    (error) => {
      if (generation === initGeneration) {
        initInFlight = false;
        initPromise = null;
      }
      throw error;
    }
  );

  return initPromise;
}

export function withTimeout(promise: Promise<void>, ms: number): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Storefront bootstrap timed out")), ms);
    void promise.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

const READINESS_TIMEOUT_MS = 10_000;

/**
 * Readiness gate for session-bound calls. `sdk` is callable before
 * initStorefront() has established a session, so the first wishlist read can
 * race the bootstrap. A failed bootstrap is swallowed so the request still
 * proceeds on the SDK's own on-demand session path rather than being blocked.
 */
export async function whenStorefrontReady(): Promise<void> {
  try {
    await withTimeout(initStorefront(), READINESS_TIMEOUT_MS);
  } catch {
    // Fall through to the on-demand session path.
  }
}

export function destroyCheckout() {
  // The memo describes the checkout being torn down, so it has to go with it.
  initGeneration += 1;
  initPromise = null;
  initInFlight = false;
  checkoutStarted = false;
  destroyCheckoutSingleton();
}

/**
 * Starts the anonymous session that replaces one storefront-sdk cleared. Until it exists, checkout
 * keeps the rejected pair, so a failure is retried after 1, 2 and 4 seconds, then reported.
 */
function replaceClearedSession(attempt = 0): void {
  setTimeout(
    () => {
      void sdk.ensureAccessToken().catch((error: unknown) => {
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

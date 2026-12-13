import { createSessionChangeNotifier } from "@ce/little-things-shared/lib/session-change";
import { getCheckout, initCheckout } from "@commercengine/checkout";
import { createAstroStorefront } from "@commercengine/storefront/astro";
import { checkoutEnvironment, storefrontConfig } from "./storefront-config";

const sessionChange = createSessionChangeNotifier();

/**
 * Subscribe to the session changing hands: a checkout sign-in or sign-out, or the SDK ending a
 * session whose refresh was definitively rejected. Session-bound reads (the wishlist) reset on it.
 */
export const onSessionChange = sessionChange.subscribe;

export const storefront = createAstroStorefront({
  ...storefrontConfig,
  onTokensUpdated: (accessToken, refreshToken) => {
    // SDK -> checkout. Safe before the iframe is ready: checkout buffers the pair until it can
    // deliver it. Before `initCheckout` it is a no-op, and `initStorefront` hands the stored
    // pair over upfront instead.
    getCheckout().updateTokens(accessToken, refreshToken);
    if (typeof window !== "undefined") sessionChange.update(accessToken);
  },
  // storefront-sdk 0.17 clears a managed session after a definitive refresh rejection.
  onTokensCleared: () => {
    if (typeof window === "undefined") return;
    sessionChange.update(null);
    // Checkout has no way to drop the rejected pair, so a fresh anonymous session
    // replaces it through onTokensUpdated → updateTokens. Deferred to run outside the SDK's clear.
    setTimeout(() => void bootstrapStorefront().catch(() => undefined), 0);
  },
});

// Lazy: clientStorefront() throws during SSR, and hooks only reach for it inside
// queryFn callbacks, which run on the client.
let clientSdk: ReturnType<typeof storefront.clientStorefront> | null = null;

/** The browser session client, for session-bound calls (wishlist). Catalog reads use public. */
export function getSdk() {
  if (!clientSdk) clientSdk = storefront.clientStorefront();
  return clientSdk;
}

// Seed the identity from storage, so the first token update for the same visitor is not
// mistaken for a session change.
if (typeof window !== "undefined") {
  void getSdk()
    .session.peekAccessToken()
    .then(sessionChange.prime, () => undefined);
}

let bootstrapPromise: Promise<void> | null = null;

/**
 * Eager session establishment: a deduplicated `ensureAccessToken()`, which makes no request while
 * the stored token is valid, refreshes it when expired, and mints an anonymous session when there
 * is none. Memoized, and retried on the next call if it failed.
 */
function bootstrapStorefront(): Promise<void> {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = storefront.bootstrap().catch((error) => {
    bootstrapPromise = null;
    throw error;
  });

  return bootstrapPromise;
}

let initPromise: Promise<void> | null = null;
// Separate from `initPromise`: a retry after a failed bootstrap must not build a second iframe.
let checkoutStarted = false;

/**
 * Session bootstrap plus Hosted Checkout, once per document. View Transitions keep the document,
 * and the checkout iframe in its `<body>`, alive across navigations, so the `astro:page-load`
 * calls after the first one return this same promise. A failure clears it so the next call retries.
 */
export function initStorefront(): Promise<void> {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const sdk = getSdk();

    // A returning visitor's stored token may have expired: let the SDK refresh it before checkout
    // sees it (no request while it is still valid), so the SDK and the iframe never refresh with
    // the same refresh token. A first visit has nothing to refresh, so checkout starts now and the
    // session bootstraps alongside it; the new pair reaches the iframe through `onTokensUpdated`
    // -> `updateTokens`, which checkout buffers until it is ready. That forwarding needs
    // `initCheckout` to have run first: the checkout store drops an update that arrives earlier.
    // Either token means a stored session: the refresh token is what a refresh would spend.
    const hasStoredSession = async () =>
      (await sdk.session.peekAccessToken()) !== null ||
      (await sdk.session.peekRefreshToken()) !== null;
    let returning = await hasStoredSession();
    if (returning) {
      try {
        await bootstrapStorefront();
      } catch (error) {
        // A definitive refresh rejection ends the session (storefront-sdk 0.17 clears it), which
        // leaves nothing to refresh: carry on as a first visit. Anything else retries later.
        if (await hasStoredSession()) throw error;
        returning = false;
      }
    }

    if (!checkoutStarted) {
      const [accessToken, refreshToken] = await Promise.all([
        sdk.session.peekAccessToken(),
        sdk.session.peekRefreshToken(),
      ]);

      checkoutStarted = true;
      initCheckout({
        storeId: storefrontConfig.storeId,
        apiKey: storefrontConfig.apiKey ?? "",
        environment: checkoutEnvironment,
        authMode: "provided",
        accessToken: accessToken ?? undefined,
        refreshToken: refreshToken ?? undefined,
        onTokensUpdated: ({ accessToken, refreshToken }) => {
          // checkout -> SDK: keep the SDK, the session owner, in step with a checkout sign-in.
          void sdk.setTokens(accessToken, refreshToken);
        },
      });
    }

    if (!returning) await bootstrapStorefront();
  })().catch((error) => {
    initPromise = null;
    throw error;
  });

  return initPromise;
}

/**
 * Readiness gate for session-bound calls. getSdk() returns a usable SDK before
 * bootstrap() has created a session, so the first wishlist read can race it.
 * A failed bootstrap is swallowed so the request still proceeds on the SDK's
 * own on-demand session path rather than being blocked outright.
 */
export async function whenStorefrontReady(): Promise<void> {
  try {
    await initStorefront();
  } catch {
    // Fall through to the on-demand session path.
  }
}

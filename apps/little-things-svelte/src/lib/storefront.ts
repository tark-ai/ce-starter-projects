import type { CheckoutConfig } from "@commercengine/checkout";
import { createSvelteKitStorefront } from "@commercengine/storefront/sveltekit";
import { browser } from "$app/env";
import { checkout } from "./checkout.svelte";
import { createSessionChangeNotifier } from "./session-change";
import { checkoutEnvironment, storefrontConfig } from "./storefront-config";

const sessionChange = createSessionChangeNotifier();

/** Fires when the session changes hands, so session-bound state can drop the old identity's data. */
export const onSessionChange = sessionChange.subscribe;

export const storefront = createSvelteKitStorefront({
  ...storefrontConfig,
  // Both callbacks fire only from the browser session client.
  onTokensUpdated: (accessToken, refreshToken) => {
    checkout.updateTokens(accessToken, refreshToken);
    sessionChange.update(accessToken);
  },
  onTokensCleared: () => {
    sessionChange.update(null);
    // Checkout has no way to drop the rejected pair, so a fresh anonymous session
    // replaces it through onTokensUpdated → updateTokens. Deferred to run outside the SDK's clear.
    setTimeout(() => void storefront.bootstrap().catch(() => undefined), 0);
  },
});

let clientSdk: ReturnType<typeof storefront.clientStorefront> | null = null;

/**
 * The browser session client, for session-bound work only: cart, wishlist, auth, account and
 * orders. `clientStorefront()` throws on the server.
 */
export function getSdk() {
  clientSdk ??= storefront.clientStorefront();
  return clientSdk;
}

// Seed the identity from storage, so the first token update for the same visitor is not
// mistaken for a session change.
if (browser)
  void getSdk()
    .session.peekAccessToken()
    .then(sessionChange.prime, () => undefined);

/**
 * The API-key client for public catalog reads in the browser: products, categories, search,
 * related products and SKUs. It carries no session, so a catalog read never waits on, or
 * refreshes, the visitor's tokens.
 */
export function getPublicSdk() {
  return storefront.publicStorefront();
}

type ClientSdk = ReturnType<typeof getSdk>;

/** Hosted Checkout in `provided` mode, seeded with the tokens storage holds when it mounts. */
function mountCheckout(sdk: ClientSdk): Promise<void> {
  return checkout.mount(async (): Promise<CheckoutConfig> => {
    const [accessToken, refreshToken] = await Promise.all([
      sdk.session.peekAccessToken(),
      sdk.session.peekRefreshToken(),
    ]);
    return {
      storeId: storefrontConfig.storeId,
      apiKey: storefrontConfig.apiKey,
      environment: checkoutEnvironment,
      authMode: "provided",
      accessToken: accessToken ?? undefined,
      refreshToken: refreshToken ?? undefined,
      // Checkout → SDK: a sign-in or refresh inside checkout becomes the storefront's session.
      onTokensUpdated: ({ accessToken, refreshToken }) => {
        void sdk.setTokens(accessToken, refreshToken);
      },
    };
  });
}

let initPromise: Promise<void> | null = null;

/** Establish the session and mount Hosted Checkout, once. A failure clears the cache so a retry runs. */
export function initStorefront(): Promise<void> {
  if (initPromise) return initPromise;

  const attempt: Promise<void> = (async () => {
    const sdk = getSdk();
    // A returning visitor's stored token may have expired: let the SDK refresh it before checkout
    // sees it (no request while it is still valid), so the SDK and the iframe never refresh with
    // the same refresh token. A first visit has nothing to refresh, so checkout starts now and the
    // session bootstraps alongside it; the new tokens reach the iframe through onTokensUpdated →
    // updateTokens, which the checkout store holds until the iframe exists and checkout buffers
    // until it is ready.
    // Either token means a stored session: the refresh token is what a refresh would spend.
    const hasStoredSession = async () =>
      (await sdk.session.peekAccessToken()) !== null ||
      (await sdk.session.peekRefreshToken()) !== null;
    let returning = await hasStoredSession();
    if (returning) {
      try {
        await storefront.bootstrap();
      } catch (error) {
        // A definitive refresh rejection ends the session (storefront-sdk clears it), which
        // leaves nothing to refresh: carry on as a first visit. Anything else retries later.
        if (await hasStoredSession()) throw error;
        returning = false;
      }
    }
    if (returning) await mountCheckout(sdk);
    else await Promise.all([mountCheckout(sdk), storefront.bootstrap()]);
  })().catch((error) => {
    if (initPromise === attempt) initPromise = null;
    throw error;
  });

  initPromise = attempt;
  return attempt;
}

/**
 * Remove the checkout iframe when the root layout unmounts (HMR), so the next `initStorefront()`
 * mounts a fresh one instead of leaving two. The session itself stays.
 */
export function teardownStorefront() {
  initPromise = null;
  checkout.destroy();
}

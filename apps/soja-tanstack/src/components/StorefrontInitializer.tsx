import { createHostedCheckoutBridge } from "@commercengine/ai/checkout";
import { registerCommerceWebMcp } from "@commercengine/ai/webmcp";
import { getCheckout, initCheckout } from "@commercengine/checkout";
import { destroyCheckout } from "@commercengine/checkout/react";
import { useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { routes, site } from "@/lib/commerce-seo.config";
import { ensureClientSessionBootstrapped } from "@/lib/session-bootstrap";
import { storefront, storefrontConfig } from "@/lib/storefront";

/**
 * Canonical client bootstrap for the starter app.
 *
 * 1. Registers WebMCP capabilities immediately; session-bound tools report not-ready until the
 *    session exists. The lifecycle signal cancels a registration still in flight on unmount.
 * 2. Establishes the storefront session and initializes hosted checkout: a returning visitor's
 *    session is refreshed first, a first visit starts checkout and bootstraps in parallel.
 * 3. Keeps checkout and storefront tokens synchronized in both directions.
 *
 * Public prerendered reads use `storefront.publicStorefront()`.
 * Session-bound flows call `ensureClientSessionBootstrapped()` before they trigger server
 * functions that depend on a persisted session cookie.
 */
export function StorefrontInitializer() {
  const router = useRouter();

  useEffect(() => {
    const lifecycle = new AbortController();
    let agentTools: AbortController | null = null;

    registerCommerceWebMcp({
      storefront,
      siteUrl: site.url,
      routes,
      checkout: createHostedCheckoutBridge({ getState: () => getCheckout() }),
      navigation: { navigate: (url) => router.navigate({ href: url }) },
      // The package reports the outcome; `unsupported` is the ordinary case in a browser
      // without WebMCP, not a fault.
      diagnostics: import.meta.env.DEV
        ? // biome-ignore lint/suspicious/noConsole: development diagnostic
          (event) => console.info("[commerce-ai]", event.code, event.message ?? "")
        : undefined,
      signal: lifecycle.signal,
    })
      .then((controller) => {
        if (lifecycle.signal.aborted) controller?.abort();
        else agentTools = controller;
      })
      .catch((error) => {
        // Cancellation is this effect's own cleanup arriving, not a fault.
        if (lifecycle.signal.aborted) return;
        // biome-ignore lint/suspicious/noConsole: surface registration failures
        console.error("Failed to register Commerce Engine agent tools", error);
      });

    const initHostedCheckout = async () => {
      const sdk = storefront.clientStorefront();
      // A returning visitor's stored token may have expired: let the SDK refresh it before
      // checkout sees it (no request while it is still valid), so the SDK and the iframe never
      // refresh with the same refresh token. A first visit has nothing to refresh, so checkout
      // starts now and the session bootstraps alongside it; the new tokens reach the iframe
      // through the config's onTokensUpdated -> updateTokens (buffered until it is ready).
      // Either token means a stored session: the refresh token is what a refresh would spend.
      const returning =
        (await sdk.session.peekAccessToken()) !== null ||
        (await sdk.session.peekRefreshToken()) !== null;
      if (returning) {
        // An ended session already carries on as a first visit inside the helper. It throws while
        // tokens remain (offline, a 5xx, or another failure the SDK did not clear): retried once
        // after a second, unless the initializer was cleaned up meanwhile, then reported.
        try {
          await ensureClientSessionBootstrapped();
        } catch {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          if (lifecycle.signal.aborted) return;
          await ensureClientSessionBootstrapped();
        }
      }

      const [accessToken, refreshToken] = await Promise.all([
        sdk.session.peekAccessToken(),
        sdk.session.peekRefreshToken(),
      ]);
      if (lifecycle.signal.aborted) return;

      // `initCheckout` replaces any existing instance and cleanup destroys this one, so a
      // Strict Mode or Fast Refresh double mount never leaves two iframes.
      initCheckout({
        storeId: storefrontConfig.storeId,
        apiKey: storefrontConfig.apiKey,
        environment: storefrontConfig.environment,
        authMode: "provided",
        accessToken: accessToken ?? undefined,
        refreshToken: refreshToken ?? undefined,
        onTokensUpdated: ({ accessToken, refreshToken }) => {
          void sdk.setTokens(accessToken, refreshToken);
        },
      });

      if (!returning) await ensureClientSessionBootstrapped();
    };

    initHostedCheckout().catch((error) => {
      // biome-ignore lint/suspicious/noConsole: surface bootstrap/checkout init failures
      console.error("Failed to bootstrap the storefront session or start hosted checkout", error);
    });

    return () => {
      lifecycle.abort();
      agentTools?.abort();
      destroyCheckout();
    };
  }, [router]);

  return null;
}

"use client";

import { destroyCheckout, initCheckout } from "@commercengine/checkout";
import { useEffect } from "react";
import { checkoutConfig, storefront } from "@/lib/storefront";

/**
 * Establishes the browser session and starts Hosted Checkout.
 *
 * A returning visitor's stored token may have expired, so the SDK settles it first (no request
 * while it is still valid) and checkout receives a current token: the SDK and the iframe never
 * refresh with the same refresh token. A first visit has nothing to refresh, so checkout starts
 * immediately and the session bootstraps alongside it; the new tokens reach the iframe through the
 * storefront config's `onTokensUpdated` → `getCheckout().updateTokens()`, which checkout buffers
 * until its iframe can receive.
 */
export function StorefrontBootstrap() {
  useEffect(() => {
    let active = true;

    async function init() {
      const sdk = storefront.clientStorefront();
      // Passive reads throughout: `peek*` never mints or refreshes.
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
          await storefront.bootstrap();
          break;
        } catch (error) {
          if (!(await hasStoredSession())) returning = false;
          else if (attempt === 2) throw error;
          else {
            await new Promise((resolve) => setTimeout(resolve, 1000));
            if (!active) return;
          }
        }
      }

      const [accessToken, refreshToken] = await Promise.all([
        sdk.session.peekAccessToken(),
        sdk.session.peekRefreshToken(),
      ]);

      // Unmounted meanwhile (React StrictMode runs effects twice in development, and Fast Refresh
      // remounts). The cleanup already ran; the surviving mount owns the iframe.
      if (!active) return;

      // Replaces any existing instance, so a remount never leaves two iframes behind.
      initCheckout({
        ...checkoutConfig,
        authMode: "provided",
        accessToken: accessToken ?? undefined,
        refreshToken: refreshToken ?? undefined,
        onTokensUpdated: ({ accessToken, refreshToken }) => {
          void sdk.setTokens(accessToken, refreshToken);
        },
      });

      if (!returning) await storefront.bootstrap();
    }

    init().catch((error) => {
      // biome-ignore lint/suspicious/noConsole: surface bootstrap failures for debugging
      console.error("Storefront bootstrap failed", error);
    });

    return () => {
      active = false;
      destroyCheckout();
    };
  }, []);

  return null;
}

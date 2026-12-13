import { storefront } from "@/lib/storefront";

/**
 * Establishes the browser session before a session-bound server function reads its cookie.
 *
 * Not memoized: `storefront.bootstrap()` dedupes concurrent calls and runs again once settled,
 * so it is cheap with a live session and starts a new anonymous one after storefront-sdk has
 * ended the old one. A bootstrap that refreshes an expired session the API then refuses fails
 * with the tokens cleared; the retry is the new anonymous session.
 */
export async function ensureClientSessionBootstrapped(): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    await storefront.bootstrap();
  } catch (error) {
    // Tokens still stored: a transient failure (offline, 5xx), not an ended session.
    const { session } = storefront.clientStorefront();
    if ((await session.peekAccessToken()) || (await session.peekRefreshToken())) throw error;
    await storefront.bootstrap();
  }
}

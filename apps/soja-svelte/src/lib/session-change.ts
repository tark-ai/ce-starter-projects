/**
 * Tells session-bound state (the wishlist) when the session changes hands: a sign-in or sign-out
 * inside Hosted Checkout, or a session the SDK ended after a definitive refresh rejection.
 *
 * Identity is the token's `ulid` claim, the user id storefront-sdk itself reads from every access
 * token it issues, so a routine refresh for the same visitor does not count as a change. A token
 * without a readable `ulid` is not one the SDK could use either; it falls back to the raw token, so
 * at worst every refresh of such a token resets the wishlist once.
 *
 * Fed from the storefront config's `onTokensUpdated` and `onTokensCleared`. Call `prime` with the
 * stored token when the browser client starts, so the first update for the same visitor is not
 * mistaken for a change.
 */
function identityFromToken(accessToken: string | null): string | null {
  if (!accessToken) return null;
  try {
    const payload = accessToken.split(".")[1];
    if (!payload) return accessToken;
    let base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    base64 += "=".repeat((4 - (base64.length % 4)) % 4);
    const claims = JSON.parse(atob(base64)) as { ulid?: unknown };
    return typeof claims.ulid === "string" ? claims.ulid : accessToken;
  } catch {
    return accessToken;
  }
}

export function createSessionChangeNotifier() {
  const listeners = new Set<() => void>();
  // `undefined` until primed or first updated: nothing is known about the session yet.
  let identity: string | null | undefined;

  return {
    /** Record the stored session's identity without notifying. A no-op once identity is known. */
    prime(accessToken: string | null) {
      if (identity === undefined) identity = identityFromToken(accessToken);
    },
    update(accessToken: string | null) {
      const next = identityFromToken(accessToken);
      if (identity === next) return;
      const previous = identity;
      identity = next;
      // A first session where there was none hands nothing over: nothing session-bound was read
      // without one. The read that minted it is already reading for the new identity.
      if (previous === null) return;
      for (const listener of listeners) {
        try {
          listener();
        } catch (error) {
          // One failing listener must not stop the others from resetting.
          // biome-ignore lint/suspicious/noConsole: a broken reset must not go unnoticed
          console.error("Session change listener failed:", error);
        }
      }
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

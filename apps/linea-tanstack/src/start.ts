import { createStart } from "@tanstack/react-start";

/**
 * Serves `.md` mirrors and negotiates `Accept: text/markdown` ahead of route matching.
 *
 * A request middleware rather than file routes: TanStack params must be valid JavaScript
 * identifiers, so a `/product/$slug.md` route is rejected — the middleware intercepts the
 * suffix before the router ever sees it.
 *
 * The browser bundle loads this file too, and the middleware holds the `seo` instance (and with
 * it a storefront client), so it is imported on the server only.
 */
export const startInstance = createStart(async () => ({
  requestMiddleware: import.meta.env.SSR
    ? [(await import("@/lib/seo-middleware")).seoMiddleware]
    : [],
}));

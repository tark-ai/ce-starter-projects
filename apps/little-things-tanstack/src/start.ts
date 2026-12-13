import { createStart } from "@tanstack/react-start";

/**
 * Every SEO surface from one middleware: `.md` mirrors, `Accept: text/markdown` negotiation,
 * robots.txt and the XML sitemap. Markdown mirrors *require* this — TanStack route params must
 * be valid JavaScript identifiers, so a `$slug.md` file route is rejected outright.
 *
 * The browser bundle loads this file too, and the middleware holds the `seo` instance (and with
 * it a storefront client), so it is imported on the server only.
 */
export const startInstance = createStart(async () => ({
  requestMiddleware: import.meta.env.SSR
    ? [(await import("@/lib/seo-middleware")).seoMiddleware]
    : [],
}));

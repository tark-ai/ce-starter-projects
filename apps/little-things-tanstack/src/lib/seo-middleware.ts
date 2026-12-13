import { createTanStackStartSeoMiddleware } from "@commercengine/seo/tanstack-start/server";
import { seo } from "@/lib/seo";

/** Server-only: holds the `seo` instance. `src/start.ts` imports it only on the server. */
export const seoMiddleware = createTanStackStartSeoMiddleware(seo, { robots: true, sitemap: true });

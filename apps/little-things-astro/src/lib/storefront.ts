import { createAstroServerStorefront } from "@commercengine/storefront/astro/server";
import { storefrontConfig } from "./storefront-config";

/** Server and build only: page frontmatter, the SEO instance and its endpoint. */
export const serverStorefront = createAstroServerStorefront(storefrontConfig);

/** API-key-backed public reads for prerendering. Never creates or reads a session. */
export const publicSdk = serverStorefront.publicStorefront();

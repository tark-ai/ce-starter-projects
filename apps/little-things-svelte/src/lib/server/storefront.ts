import { createSvelteKitServerStorefront } from "@commercengine/storefront/sveltekit/server";
import { storefrontConfig } from "#lib/storefront-config.js";

export const serverStorefront = createSvelteKitServerStorefront(storefrontConfig);

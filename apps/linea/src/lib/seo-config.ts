import { defineCommerceSeoConfig } from "@commercengine/seo/config";
import { SITE_NAME, SITE_URL } from "./constants";

/**
 * Site identity and public routes, shared by @commercengine/seo and @commercengine/ai, so a
 * crawler and an agent are told the same URL for the same product. No storefront import, so
 * client code can read this without pulling one into the bundle.
 */
export const commerceSeo = defineCommerceSeoConfig({
  site: {
    name: SITE_NAME,
    url: SITE_URL,
    brandName: SITE_NAME,
    description: "Timeless fine jewelry, crafted to be worn every day.",
    locale: "en_US",
  },
  routes: { productBase: "/product", categoryBase: "/category" },
});

export const { site, routes } = commerceSeo;

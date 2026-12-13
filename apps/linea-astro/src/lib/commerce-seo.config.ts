import { defineCommerceSeoConfig } from "@commercengine/seo/config";

/**
 * Site identity and public routes, shared by @commercengine/seo and @commercengine/ai.
 * No storefront import, so client code can read this without pulling one into the bundle.
 */
export const commerceSeo = defineCommerceSeoConfig({
  site: {
    name: "LINEA",
    url: "https://linea-astro.demo.commercengine.com",
    brandName: "LINEA",
    description: "Timeless fine jewelry, crafted to be worn every day.",
    locale: "en_US",
  },
  routes: { productBase: "/product", categoryBase: "/category" },
});

export const { site, routes } = commerceSeo;

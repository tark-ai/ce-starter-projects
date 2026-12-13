import { serializeJsonLd } from "@commercengine/seo/sveltekit";
import { FRAMEWORK, SITE_NAME, SITE_URL } from "#lib/seo.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { PageServerLoad } from "./$types";

// Serialized by @commercengine/seo, which escapes `<`, `>` and `&` for an inline script.
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Commerce Engine",
    url: "https://www.commercengine.io",
    logo: `${SITE_URL}/icon.png`,
    description: `Commerce Engine is a headless e-commerce platform. ${SITE_NAME} is an open-source reference storefront built with ${FRAMEWORK}.`,
  },
].map(serializeJsonLd);

export const load: PageServerLoad = async () => {
  // One request covers both product rows plus the testimonial's overlapping card.
  try {
    const sdk = serverStorefront.publicStorefront();
    const { data } = await sdk.catalog.listSkus({ page: 1, limit: 24 });
    return { skus: data?.skus ?? [], jsonLd };
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: surface catalog failures during prerender
    console.error("Failed to load home products:", error);
    return { skus: [], jsonLd };
  }
};

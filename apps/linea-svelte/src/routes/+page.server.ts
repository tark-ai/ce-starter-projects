import { serializeJsonLd } from "@commercengine/seo/sveltekit";
import { DEFAULT_DESCRIPTION, FRAMEWORK, SITE_NAME, SITE_URL } from "#lib/seo.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { PageServerLoad } from "./$types";

const homeJsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: DEFAULT_DESCRIPTION,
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
    logo: `${SITE_URL}/favicon.svg`,
    description: `Commerce Engine is a headless e-commerce platform. ${SITE_NAME} is an open-source reference storefront built with ${FRAMEWORK}.`,
  },
];

export const load: PageServerLoad = async () => {
  const sdk = serverStorefront.publicStorefront();
  const { data } = await sdk.catalog.listSkus({ page: 1, limit: 6 });
  return {
    products: data?.skus ?? [],
    // Serialized by @commercengine/seo, which escapes `<`, `>` and `&` for an inline script.
    jsonLd: homeJsonLd.map(serializeJsonLd),
  };
};

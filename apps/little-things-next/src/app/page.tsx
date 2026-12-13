/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD escaped by serializeJsonLd */
import { serializeJsonLd } from "@commercengine/seo";
import type { Item } from "@commercengine/storefront";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { storefront } from "@/lib/storefront";
import { HomeContent } from "./home-content";

const FRAMEWORK = "Next.js";

export const revalidate = 3600;

export default async function Home() {
  let products: Item[] = [];
  try {
    const sdk = storefront.publicStorefront();
    const { data } = await sdk.catalog.listSkus({ page: 1, limit: 6 });
    products = data?.skus ?? [];
  } catch {
    products = [];
  }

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
      logo: `${SITE_URL}/favicon.svg`,
      description: `Commerce Engine is a headless e-commerce platform. ${SITE_NAME} is an open-source reference storefront built with ${FRAMEWORK}.`,
    },
  ];

  return (
    <>
      {jsonLd.map((schema) => (
        <script
          key={schema["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
      ))}
      <HomeContent initialProducts={products} />
    </>
  );
}

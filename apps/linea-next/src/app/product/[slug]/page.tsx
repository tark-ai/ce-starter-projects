/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD escaped by serializeJsonLd */
/** biome-ignore-all lint/style/useComponentExportOnlyModules: Next.js page conventions */
import { type CommerceSeoRouteHint, serializeJsonLd } from "@commercengine/seo";
import { createProductMetadata, productOpenGraphTags } from "@commercengine/seo/nextjs";
import type { ProductDetail } from "@commercengine/storefront";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { seo } from "@/lib/seo";
import { storefront } from "@/lib/storefront";
import { ProductContent } from "./product-content";

export const revalidate = 3600;

export async function generateStaticParams() {
  const sdk = storefront.publicStorefront();
  const { data } = await sdk.catalog.listProducts({ limit: 100 });
  return (data?.products ?? []).map((product) => ({
    slug: product.slug || product.id,
  }));
}

/** The route this file renders, handed to every SEO surface as the hint. */
function productRoute(slug: string): CommerceSeoRouteHint {
  return { path: `/product/${slug}`, slug };
}

interface ProductLoad {
  product?: ProductDetail;
  /** Only a confirmed absence. A transient failure leaves the client query to retry. */
  notFound: boolean;
}

/**
 * `generateMetadata` and the page are separate invocations in the App Router; `cache()` lets them
 * share one catalog read per request.
 */
const loadProduct = cache(async (slug: string): Promise<ProductLoad> => {
  try {
    const productId = await seo.resolveProductRoute(slug);
    if (!productId) return { notFound: true };

    const { data, error, response } = await storefront
      .publicStorefront()
      .catalog.getProductDetail({ product_id: productId });

    // Only a 404 means the product is genuinely absent; any other status is a transient API
    // failure that ProductContent can retry on the client.
    if (error) return { notFound: response.status === 404 };
    return { product: data?.product, notFound: !data?.product };
  } catch {
    // Transport/server failure: fall through to the client-retry fallback.
    return { notFound: false };
  }
});

/**
 * Product and breadcrumb JSON-LD from one resolved context. The breadcrumb is the page's job:
 * the package emits the product schema only.
 */
async function productJsonLd(product: ProductDetail, slug: string) {
  const page = await seo.productPage(product, productRoute(slug));
  const category = product.categories?.[0];
  const categoryUrl = category ? await seo.categoryUrl(category) : null;

  return [
    page.jsonLd(),
    seo.breadcrumbJsonLd([
      { name: "Home", url: seo.config.site.url },
      ...(category && categoryUrl ? [{ name: category.name, url: categoryUrl }] : []),
      { name: product.name, url: page.context.canonicalUrl },
    ]),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await loadProduct(slug);

  // A confirmed absence renders the 404 page. A transient failure gets plain metadata, not
  // noindex: the page is cached for the revalidate window, and a cached noindex could drop a
  // live product from search. The client query fills the page in.
  if (!product) return { title: "Product", alternates: { canonical: productRoute(slug).path } };
  return createProductMetadata(seo, product, productRoute(slug));
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sdk = storefront.publicStorefront();

  const [{ product, notFound: confirmedNotFound }, similarResult] = await Promise.all([
    loadProduct(slug),
    sdk.catalog.listSimilarProducts({ product_id: [slug] }),
  ]);

  // Serve the global 404 only for a confirmed not-found. A transient failure renders the
  // fallback so ProductContent's client query can retry.
  if (confirmedNotFound) notFound();

  const similarItems = similarResult.data?.products ?? [];
  const jsonLd = product ? await productJsonLd(product, slug) : [];

  return (
    <>
      {product &&
        productOpenGraphTags(product).map((tag) => (
          <meta key={tag.property} property={tag.property} content={tag.content} />
        ))}
      {jsonLd.map((schema) => (
        <script
          key={schema["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
      ))}
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <ProductContent serverProduct={product} serverSimilarItems={similarItems} />
      </Suspense>
    </>
  );
}

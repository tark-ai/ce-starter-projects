/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD escaped by serializeJsonLd */
/** biome-ignore-all lint/style/useComponentExportOnlyModules: Next.js page conventions */
import { type CommerceSeoRouteHint, serializeJsonLd } from "@commercengine/seo";
import { createProductMetadata, productOpenGraphTags } from "@commercengine/seo/nextjs";
import type { ProductDetail } from "@commercengine/storefront";
import type { Metadata } from "next";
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

/**
 * `generateMetadata` and the page are separate invocations in the App Router; `cache()` lets them
 * share one catalog read per request.
 */
const loadProduct = cache(async (slug: string): Promise<ProductDetail | undefined> => {
  const productId = await seo.resolveProductRoute(slug);
  if (!productId) return undefined;

  const { data } = await storefront
    .publicStorefront()
    .catalog.getProductDetail({ product_id: productId });
  return data?.product;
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
  const product = await loadProduct(slug);

  if (!product) return { title: "Product Not Found" };
  return createProductMetadata(seo, product, productRoute(slug));
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const sdk = storefront.publicStorefront();

  const [product, similarResult] = await Promise.all([
    loadProduct(slug),
    sdk.catalog.listSimilarProducts({ product_id: [slug] }),
  ]);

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

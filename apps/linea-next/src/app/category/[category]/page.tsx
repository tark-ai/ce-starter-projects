/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD escaped by serializeJsonLd */
/** biome-ignore-all lint/style/useComponentExportOnlyModules: Next.js page conventions */
import { type CommerceSeoRouteHint, serializeJsonLd } from "@commercengine/seo";
import { createCategoryMetadata } from "@commercengine/seo/nextjs";
import type { Item, ProductCategory } from "@commercengine/storefront";
import type { Metadata } from "next";
import { cache } from "react";
import { seo } from "@/lib/seo";
import { storefront } from "@/lib/storefront";
import { CategoryContent } from "./category-content";

export const revalidate = 3600;

export async function generateStaticParams() {
  const sdk = storefront.publicStorefront();
  const { data } = await sdk.catalog.listCategories();
  return (data?.categories ?? []).map((category) => ({
    category: category.slug ?? category.id,
  }));
}

/** The route this file renders, handed to every SEO surface as the hint. */
function categoryRoute(slug: string): CommerceSeoRouteHint {
  return { path: `/category/${slug}`, slug };
}

/**
 * `generateMetadata` and the page are separate invocations in the App Router; `cache()` lets them
 * share one catalog read per request. `nested_level` makes each record carry `child_categories`,
 * which the metadata builder's `ProductCategory` shape needs.
 */
const loadCategory = cache(async (slug: string): Promise<ProductCategory | undefined> => {
  const decoded = decodeURIComponent(slug);
  const { data } = await storefront.publicStorefront().catalog.listCategories({ nested_level: 4 });
  return data?.categories?.find((entry) => entry.slug === decoded);
});

/**
 * Collection and breadcrumb JSON-LD from one resolved context, with the first page of products
 * as the collection's item list.
 */
async function categoryJsonLd(category: ProductCategory, slug: string, skus: Item[]) {
  const page = await seo.categoryPage(category, categoryRoute(slug));
  const listed = skus.slice(0, 20);
  const urls = await Promise.all(
    listed.map((item) =>
      seo.resolveProductUrl({
        productId: item.product_id,
        productSlug: item.product_slug ?? item.product_id,
      })
    )
  );
  const itemListElement = listed
    .map((item, index) => ({ name: item.product_name, url: urls[index] }))
    .filter((entry): entry is { name: string; url: string } => Boolean(entry.url))
    .map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry }));

  return [
    {
      ...page.jsonLd(),
      ...(itemListElement.length > 0
        ? { mainEntity: { "@type": "ItemList", itemListElement } }
        : {}),
    },
    seo.breadcrumbJsonLd([
      { name: "Home", url: seo.config.site.url },
      { name: category.name, url: page.context.canonicalUrl },
    ]),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const matched = await loadCategory(category);

  if (!matched) return { title: decodeURIComponent(category) };
  return createCategoryMetadata(seo, matched, categoryRoute(category));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const sdk = storefront.publicStorefront();

  const matched = await loadCategory(category);

  const { data: skusData } = await sdk.catalog.listSkus({
    page: 1,
    limit: 20,
    category_id: matched?.id ? [matched.id] : undefined,
  });

  const skus = skusData?.skus ?? [];
  // An unresolved slug is not a catalog record, so it gets no structured data or canonical.
  const jsonLd = matched ? await categoryJsonLd(matched, category, skus) : [];

  return (
    <>
      {jsonLd.map((schema) => (
        <script
          key={schema["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
        />
      ))}
      <CategoryContent initialSkus={skus} initialPagination={skusData?.pagination} />
    </>
  );
}

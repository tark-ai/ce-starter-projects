/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD escaped by serializeJsonLd */
/** biome-ignore-all lint/style/useComponentExportOnlyModules: Next.js page conventions */

import { type CommerceSeoRouteHint, serializeJsonLd } from "@commercengine/seo";
import { createCategoryMetadata } from "@commercengine/seo/nextjs";
import type { Item, Pagination, ProductCategory } from "@commercengine/storefront";
import type { Metadata } from "next";
import { cache } from "react";
import { seo } from "@/lib/seo";
import { storefront } from "@/lib/storefront";
import { CategoryContent } from "../../category-content";

export const revalidate = 3600;

export async function generateStaticParams() {
  try {
    const sdk = storefront.publicStorefront();
    const { data } = await sdk.catalog.listCategories();
    return (data?.categories ?? []).map((category) => ({
      category: category.slug ?? category.id,
    }));
  } catch {
    return [];
  }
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
  try {
    const { data } = await storefront
      .publicStorefront()
      .catalog.listCategories({ nested_level: 4 });
    return data?.categories?.find(
      (c) =>
        c.slug === decoded ||
        c.name.toLowerCase().replace(/\s+/g, "-") === decoded ||
        c.id === decoded
    );
  } catch {
    return undefined;
  }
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

  let skus: Item[] = [];
  let pagination: Pagination | undefined;

  // Resolve the category identity first, before touching the catalog. A later SKU-fetch
  // failure must not discard it, or CategoryContent needlessly re-resolves the category on
  // the client.
  const matched = await loadCategory(category);

  // Only query catalog once the category is resolved; otherwise the request
  // would silently return the whole catalog instead of this category.
  if (matched?.id) {
    try {
      const { data: skusData } = await storefront.publicStorefront().catalog.listSkus({
        page: 1,
        limit: 20,
        category_id: [matched.id],
      });

      skus = skusData?.skus ?? [];
      pagination = skusData?.pagination;
    } catch {
      // A SKU outage only empties the product/facet data; the resolved
      // category identity above is preserved.
      skus = [];
    }
  }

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
      <CategoryContent
        categorySlug={category}
        categoryId={matched?.id}
        categoryName={matched?.name}
        initialSkus={skus}
        initialPagination={pagination}
      />
    </>
  );
}

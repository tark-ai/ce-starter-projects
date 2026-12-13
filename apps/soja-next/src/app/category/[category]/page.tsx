/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: JSON-LD escaped by serializeJsonLd */
/** biome-ignore-all lint/style/useComponentExportOnlyModules: Next.js page conventions */
import { categoryTitleFromSlug, matchCategory } from "@ce/soja-shared/lib/category-slug";
import { type CommerceSeoRouteHint, serializeJsonLd } from "@commercengine/seo";
import { createCategoryMetadata } from "@commercengine/seo/nextjs";
import type { Item, Pagination, ProductCategory } from "@commercengine/storefront";
import type { Metadata } from "next";
import { cache } from "react";
import { buildFilter } from "@/lib/build-filter";
import { seo } from "@/lib/seo";
import { PLP_COPY } from "@/lib/site-content";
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
 * share one catalog read per request. `nested_level` is what makes the response carry
 * `child_categories`, which the canonical Category shape requires.
 */
const loadCategories = cache(async (): Promise<ProductCategory[]> => {
  try {
    const { data } = await storefront
      .publicStorefront()
      .catalog.listCategories({ nested_level: 4 });
    return data?.categories ?? [];
  } catch {
    return [];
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
  const matched = matchCategory(await loadCategories(), category);
  if (matched) return createCategoryMetadata(seo, matched, categoryRoute(category));

  // No live catalog at build time: fall back to the slug, without inventing a canonical.
  return { title: categoryTitleFromSlug(category), description: PLP_COPY.subtitle };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;

  const categories = await loadCategories();
  const matched = matchCategory(categories, category);
  const categoryName = matched?.name;
  const categoryDescription = matched?.description ?? undefined;

  let skus: Item[] = [];
  let pagination: Pagination | undefined;

  if (categoryName) {
    try {
      const filter = buildFilter({}, categoryName);
      const { data } = await storefront.publicStorefront().catalog.searchProducts({
        query: "",
        page: 1,
        limit: 12,
        ...(filter.length > 0 ? { filter } : {}),
      });

      skus = data?.skus ?? [];
      pagination = data?.pagination;
    } catch {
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
        categoryName={categoryName}
        categoryDescription={categoryDescription}
        categories={categories}
        initialSkus={skus}
        initialPagination={pagination}
      />
    </>
  );
}

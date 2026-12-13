import {
  type CommerceSeoHead,
  categoryJsonLd,
  type SeoScriptTag,
  serializeJsonLd,
} from "@commercengine/seo";
import { toTanStackStartHead } from "@commercengine/seo/tanstack-start";
import type { Category, Item, Pagination, ProductDetail } from "@commercengine/storefront";
import { createServerFn } from "@tanstack/react-start";
import { categoryDescription, seo } from "@/lib/seo";
import { storefront } from "@/lib/storefront";

/**
 * Catalog page data with its head, for the product and category route loaders.
 *
 * Server functions because the head is built with the `seo` instance, which must stay out of the
 * browser bundle; a route loader also runs in the browser on client-side navigation. `head` is
 * synchronous, so the loader returns this head and the route's `head` reads it back.
 */

function jsonLdScript(value: unknown): SeoScriptTag {
  return { type: "application/ld+json", content: serializeJsonLd(value) };
}

function breadcrumbScript(trail: Array<{ name: string; url: string }>): SeoScriptTag {
  return jsonLdScript(seo.breadcrumbJsonLd([{ name: "Home", url: seo.config.site.url }, ...trail]));
}

/** The first page of the listing as the CollectionPage's `mainEntity`. */
async function itemListEntity(skus: Item[]) {
  const listed = skus.slice(0, 20);
  const urls = await Promise.all(
    listed.map((item) =>
      // `product_slug` is optional on listed items; the product route also accepts the id.
      seo.resolveProductUrl({
        productId: item.product_id,
        productSlug: item.product_slug ?? item.product_id,
      })
    )
  );
  const itemListElement = listed.flatMap((item, index) => {
    const url = urls[index];
    return url ? [{ name: item.product_name, url }] : [];
  });
  if (itemListElement.length === 0) return {};

  return {
    mainEntity: {
      "@type": "ItemList",
      itemListElement: itemListElement.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        ...entry,
      })),
    },
  };
}

/** Head, Product/ProductGroup JSON-LD and breadcrumb from one resolved context. */
async function productPageHead(product: ProductDetail, slug: string) {
  const page = await seo.productPage(product, { path: `/product/${slug}`, slug });
  const category = product.categories?.[0];
  const categoryUrl = category ? await seo.categoryUrl(category) : null;
  const head = page.head();

  return toTanStackStartHead({
    ...head,
    scripts: [
      ...head.scripts,
      breadcrumbScript([
        ...(category && categoryUrl ? [{ name: category.name, url: categoryUrl }] : []),
        { name: product.name, url: page.context.canonicalUrl },
      ]),
    ],
  });
}

/** Head, CollectionPage JSON-LD (with its first products) and breadcrumb from one resolved context. */
async function categoryPageHead(category: Category, slug: string, skus: Item[]) {
  const page = await seo.categoryPage(category, { path: `/category/${slug}`, slug });
  const url = page.context.canonicalUrl;

  return toTanStackStartHead({
    ...page.head(),
    scripts: [
      jsonLdScript({ ...page.jsonLd(), ...(await itemListEntity(skus)) }),
      breadcrumbScript([{ name: category.name, url }]),
    ],
  });
}

/**
 * A category route with no catalog category behind it, which lists the whole catalog. It
 * describes the page rather than fabricating a `Category`, and has no Markdown mirror to
 * advertise.
 */
async function listingPageHead(slug: string, skus: Item[]) {
  const name = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  const description = categoryDescription(name);
  const context = seo.pageContext({
    path: `/category/${slug}`,
    title: name,
    description,
    markdown: false,
  });
  const url = context.canonicalUrl;
  const head: CommerceSeoHead = {
    title: name,
    meta: [
      ...(seo.indexable ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:title", content: name },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: name },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      jsonLdScript({
        ...categoryJsonLd({ name, description }, context),
        ...(await itemListEntity(skus)),
      }),
      breadcrumbScript([{ name, url }]),
    ],
  };
  return toTanStackStartHead(head);
}

export const fetchProductPage = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const sdk = storefront.publicStorefront();
    const { data, error, response } = await sdk.catalog.getProductDetail({ product_id: slug });
    // Only a 404 is a real absence; anything else is transient and must not be presented as a
    // permanently missing product.
    if (error && response.status !== 404) throw new Error(error.message);
    const product = data?.product;
    if (!product) return null;
    return { product, seoHead: await productPageHead(product, slug) };
  });

/**
 * One read of a category page. A failed read gets no head, so the route keeps the page out of the
 * index; `fetchCategoryPage` gives it one more try first.
 */
async function readCategoryPage(slug: string) {
  let skus: Item[] = [];
  let pagination: Pagination | undefined;
  let matched: Category | undefined;
  let failed = false;

  try {
    const sdk = storefront.publicStorefront();
    const { data: categoriesData, error: categoriesError } = await sdk.catalog.listCategories();
    if (categoriesError) throw new Error(categoriesError.message);
    matched = (categoriesData?.categories ?? []).find(
      (c) => c.slug === slug || c.name.toLowerCase().replace(/\s+/g, "-") === slug
    );

    const { data: skusData, error: skusError } = await sdk.catalog.listSkus({
      page: 1,
      limit: 20,
      category_id: matched?.id ? [matched.id] : undefined,
    });
    if (skusError) throw new Error(skusError.message);
    skus = skusData?.skus ?? [];
    pagination = skusData?.pagination;
  } catch (error) {
    failed = true;
    skus = [];
    // biome-ignore lint/suspicious/noConsole: a failed listing must not go unnoticed
    console.error("Category listing failed:", slug, error);
  }

  return {
    skus,
    pagination,
    categoryName: matched?.name,
    seoHead: failed
      ? undefined
      : matched
        ? await categoryPageHead(matched, slug, skus)
        : await listingPageHead(slug, skus),
  };
}

export const fetchCategoryPage = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }) => {
    const page = await readCategoryPage(slug);
    if (page.seoHead) return page;
    // A prerendered page keeps this answer until the next build: a passing outage would otherwise
    // ship it empty and noindex. One more try after a second.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return readCategoryPage(slug);
  });

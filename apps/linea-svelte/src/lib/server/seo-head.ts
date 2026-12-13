import { categoryJsonLd } from "@commercengine/seo";
import { type CommerceSeoHead, serializeJsonLd } from "@commercengine/seo/sveltekit";
import type { Category, ProductDetail } from "@commercengine/storefront";
import { seo } from "#lib/commerce-seo.js";
import { categoryDescription, SITE_NAME } from "#lib/seo.js";

/** The route being rendered, so the package resolves this page rather than deriving one. */
export type RouteHint = { path: string; slug: string };

function breadcrumbScript(trail: Array<{ name: string; url: string }>) {
  return {
    type: "application/ld+json" as const,
    content: serializeJsonLd(
      seo.breadcrumbJsonLd([{ name: "Home", url: seo.config.site.url }, ...trail])
    ),
  };
}

/**
 * Head, Product/ProductGroup JSON-LD and breadcrumb from one resolved context
 * (`seo.productPage`). The breadcrumb is the page's job; its URLs come from the route resolvers,
 * so a custom `productBase` / `categoryBase` stays correct here.
 */
export async function productSeoHead(
  product: ProductDetail,
  hint: RouteHint
): Promise<CommerceSeoHead> {
  const category = product.categories?.[0];
  const [page, categoryUrl] = await Promise.all([
    seo.productPage(product, hint),
    category ? seo.categoryUrl(category) : Promise.resolve(null),
  ]);
  const head = page.head();
  return {
    ...head,
    scripts: [
      ...head.scripts,
      breadcrumbScript([
        ...(category && categoryUrl ? [{ name: category.name, url: categoryUrl }] : []),
        { name: product.name, url: page.context.canonicalUrl },
      ]),
    ],
  };
}

/** Head, CollectionPage JSON-LD and breadcrumb from one resolved context (`seo.categoryPage`). */
export async function categorySeoHead(
  category: Category,
  hint: RouteHint
): Promise<CommerceSeoHead> {
  const page = await seo.categoryPage(category, hint);
  const head = page.head();
  return {
    ...head,
    scripts: [
      ...head.scripts,
      breadcrumbScript([{ name: category.name, url: page.context.canonicalUrl }]),
    ],
  };
}

/**
 * The same surfaces for a listing with no catalog category behind it (an unknown slug, or a
 * catch-all such as "shop"). There is no category to resolve, so the context comes from
 * `seo.pageContext`, and the page has no Markdown mirror: static generation writes one only for
 * real categories.
 */
export function listingSeoHead(name: string, hint: RouteHint): CommerceSeoHead {
  const title = `${name} | ${SITE_NAME}`;
  const description = categoryDescription(name);
  const context = seo.pageContext({ path: hint.path, description, markdown: false });
  return {
    title,
    meta: [
      ...(seo.indexable ? [] : [{ name: "robots", content: "noindex, nofollow" }]),
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: context.canonicalUrl },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: context.canonicalUrl }],
    scripts: [
      {
        type: "application/ld+json",
        content: serializeJsonLd(categoryJsonLd({ name, description }, context)),
      },
      breadcrumbScript([{ name, url: context.canonicalUrl }]),
    ],
  };
}

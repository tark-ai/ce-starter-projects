import {
  type CommerceSeoHead,
  type CommerceSeoRouteHint,
  createCommerceSeo,
  serializeJsonLd,
} from "@commercengine/seo";
import type { Category, Item, ProductDetail } from "@commercengine/storefront";
import { useEffect, useRef, useState } from "react";
import { commerceSeo } from "./commerce-seo.config";
import { storefront } from "./storefront";

export { routes, site } from "./commerce-seo.config";

/**
 * One SEO instance for the app. A single-page app has no server, so this client-side instance is
 * the one place head data can be built: it is resolved in an effect and applied once it arrives.
 * Browser code that only needs `site` / `routes` imports `./commerce-seo.config` instead.
 */
export const seo = createCommerceSeo({
  ...commerceSeo,
  storefront,
  // Detection cannot run in a browser (no deployment environment), so the build decides: see
  // vite.config.ts. Left to detection, every page would carry noindex in production.
  indexable: __SEO_INDEXABLE__,
});

type BreadcrumbTrail = Array<{ name: string; url: string }>;

/**
 * The package's head emits the page's own schema; the breadcrumb is the page's job. Appending it
 * to `scripts`, serialized by the package, means every consumer of the head renders it without
 * extra wiring.
 */
function withBreadcrumb(head: CommerceSeoHead, trail: BreadcrumbTrail): CommerceSeoHead {
  return {
    ...head,
    scripts: [
      ...head.scripts,
      { type: "application/ld+json", content: serializeJsonLd(seo.breadcrumbJsonLd(trail)) },
    ],
  };
}

/**
 * One resolved context per page: `productPage` / `categoryPage` resolve the route (and any
 * enrichment) once and hand back every surface, so the head, its JSON-LD and the breadcrumb all
 * describe the same URL. The breadcrumb's URLs come from the same resolvers, so a custom
 * `productBase` / `categoryBase` stays correct.
 */
async function buildProductHead(
  product: ProductDetail,
  hint: CommerceSeoRouteHint | undefined
): Promise<CommerceSeoHead> {
  const category = product.categories?.[0];
  const [page, categoryUrl] = await Promise.all([
    seo.productPage(product, hint),
    category ? seo.categoryUrl(category) : Promise.resolve(null),
  ]);

  return withBreadcrumb(page.head(), [
    { name: "Home", url: seo.config.site.url },
    ...(category && categoryUrl ? [{ name: category.name, url: categoryUrl }] : []),
    { name: product.name, url: page.context.url },
  ]);
}

/** The products a listing shows first, as the CollectionPage's `mainEntity`. */
async function itemListEntity(skus: Item[]) {
  // Exactly the products the page lists: callers pass the page they rendered.
  const listed = skus;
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

async function buildCategoryHead(
  category: Category,
  hint: CommerceSeoRouteHint | undefined,
  listed: Item[]
): Promise<CommerceSeoHead> {
  const page = await seo.categoryPage(category, hint);
  const head: CommerceSeoHead = {
    ...page.head(),
    // The package's CollectionPage, with the products the page lists as its `mainEntity`.
    scripts: [
      {
        type: "application/ld+json",
        content: serializeJsonLd({ ...page.jsonLd(), ...(await itemListEntity(listed)) }),
      },
    ],
  };

  return withBreadcrumb(head, [
    { name: "Home", url: seo.config.site.url },
    { name: category.name, url: page.context.url },
  ]);
}

/**
 * Head data for a product or category, or `null` until it resolves.
 *
 * Building it needs route resolution, which is async, so it cannot be computed inline during
 * render. `hint` is the route being rendered (`{ path, slug }`), which the page knows and the
 * package's resolvers may use. For a category, `listed` is what the page shows, so its JSON-LD
 * names the same products. Pass the result to `<Seo head={...} />`.
 */
export function useCommerceSeoHead(
  entity: ProductDetail | Category | null | undefined,
  kind: "product" | "category",
  hint?: CommerceSeoRouteHint,
  listed?: Item[]
): CommerceSeoHead | null {
  const [head, setHead] = useState<CommerceSeoHead | null>(null);
  const path = hint?.path;
  const slug = hint?.slug;
  // Rebuilt when the listed products change, not when a render hands over a new array for them.
  const listedKey = (listed ?? [])
    .map(
      (item) =>
        `${item.product_id}:${item.variant_id ?? ""}:${item.product_slug ?? ""}:${item.product_name}`
    )
    .join(",");
  // Synced after render, not during it. Declared before the head effect, so it runs first.
  const listedRef = useRef(listed ?? []);
  useEffect(() => {
    listedRef.current = listed ?? [];
  });

  useEffect(() => {
    if (!entity) {
      setHead(null);
      return;
    }
    let active = true;
    const routeHint = path ? { path, slug } : undefined;
    const build =
      kind === "product"
        ? buildProductHead(entity as ProductDetail, routeHint)
        : buildCategoryHead(entity as Category, routeHint, listedKey ? listedRef.current : []);
    void build
      .then((value) => {
        if (active) setHead(value);
      })
      .catch(() => {
        if (active) setHead(null);
      });
    return () => {
      active = false;
    };
  }, [entity, kind, path, slug, listedKey]);

  return head;
}

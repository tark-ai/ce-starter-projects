import { categorySeoHead, listingSeoHead } from "#lib/server/seo-head.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, url }) => {
  const sdk = serverStorefront.publicStorefront();

  // Resolve the category — "shop" is a catch-all that shows everything
  const { data: catData } = await sdk.catalog.listCategories();
  const categories = catData?.categories ?? [];
  const resolved = categories.find((c) => c.slug === params.category || c.id === params.category);

  const categoryId = resolved?.id;
  const displayName =
    resolved?.name ??
    (params.category
      ? params.category.charAt(0).toUpperCase() + params.category.slice(1)
      : "All Products");
  const hint = { path: url.pathname, slug: params.category };

  // Fetch initial SKUs — filtered by category_id if resolved, otherwise all
  const { data: skusData } = await sdk.catalog.listSkus({
    page: 1,
    limit: 20,
    category_id: categoryId ? [categoryId] : undefined,
  });
  const skus = skusData?.skus ?? [];
  // The head lists the products the page shows first, so it follows the SKUs.
  const seoHead = resolved ? await categorySeoHead(resolved, hint, skus) : null;

  return {
    category: params.category,
    displayName,
    categorySlug: resolved?.slug ?? null,
    skus,
    pagination: skusData?.pagination,
    seoHead,
    // The catch-all keeps the layout's site-wide Open Graph image, which the layout renders
    // whenever `seoHead` is absent, so its head travels under another name.
    listingHead: seoHead ? null : await listingSeoHead(displayName, hint, skus),
  };
};

import type { Category, Item, Pagination } from "@commercengine/storefront";
import { buildFilter } from "#lib/build-filter.js";
import { categorySeoHead, listingSeoHead } from "#lib/server/seo-head.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, url }) => {
  const sdk = serverStorefront.publicStorefront();

  // Resolve the category identity first so it survives a later SKU failure.
  let categoryName: string | undefined;
  let categoryDescription: string | undefined;
  let categories: Category[] = [];
  let resolved: Category | undefined;

  try {
    const { data } = await sdk.catalog.listCategories();
    categories = data?.categories ?? [];
    const matched = categories.find(
      (entry) =>
        entry.slug === params.category ||
        entry.name.toLowerCase().replace(/\s+/g, "-") === params.category ||
        entry.id === params.category
    );
    resolved = matched;
    categoryName = matched?.name;
    categoryDescription = matched?.description ?? undefined;
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: surface catalog failures during prerender
    console.error("Failed to resolve category:", error);
  }

  const fallbackName =
    params.category.charAt(0).toUpperCase() + params.category.slice(1).replace(/-/g, " ");

  // An unfiltered search would return the whole catalog under this heading, so an unresolved
  // category lists nothing.
  let skus: Item[] = [];
  let pagination: Pagination | undefined;
  if (categoryName) {
    try {
      const filter = buildFilter({}, categoryName);
      const { data } = await sdk.catalog.searchProducts({
        query: "",
        page: 1,
        limit: 12,
        ...(filter.length > 0 ? { filter } : {}),
      });
      skus = data?.skus ?? [];
      pagination = data?.pagination;
    } catch (error) {
      // biome-ignore lint/suspicious/noConsole: surface catalog failures during prerender
      console.error("Failed to load category products:", error);
    }
  }

  // A resolved category gets the package head; anything else keeps the layout's site-wide
  // Open Graph image (rendered whenever `seoHead` is absent), so its head has another name.
  // Both list the products the page shows first, so they follow the search.
  const hint = { path: url.pathname, slug: params.category };
  const seoHead = resolved ? await categorySeoHead(resolved, hint, skus) : null;
  const listingHead = seoHead
    ? null
    : await listingSeoHead(categoryName ?? fallbackName, hint, skus);

  return {
    categorySlug: params.category,
    categoryName: categoryName ?? fallbackName,
    categoryDescription,
    categories,
    skus,
    pagination,
    seoHead,
    listingHead,
  };
};

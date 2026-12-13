import type { Category } from "@commercengine/storefront";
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

  // A resolved category gets the package head; anything else keeps the layout's site-wide
  // Open Graph image (rendered whenever `seoHead` is absent), so its head has another name.
  const hint = { path: url.pathname, slug: params.category };
  const seoHead = resolved ? await categorySeoHead(resolved, hint) : null;
  const listingHead = seoHead ? null : listingSeoHead(categoryName ?? fallbackName, hint);

  // An unfiltered search would return the whole catalog under this heading.
  if (!categoryName) {
    return {
      categorySlug: params.category,
      categoryName: fallbackName,
      categoryDescription,
      categories,
      skus: [],
      pagination: undefined,
      seoHead,
      listingHead,
    };
  }

  try {
    const filter = buildFilter({}, categoryName);
    const { data } = await sdk.catalog.searchProducts({
      query: "",
      page: 1,
      limit: 12,
      ...(filter.length > 0 ? { filter } : {}),
    });

    return {
      categorySlug: params.category,
      categoryName,
      categoryDescription,
      categories,
      skus: data?.skus ?? [],
      pagination: data?.pagination,
      seoHead,
      listingHead,
    };
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: surface catalog failures during prerender
    console.error("Failed to load category products:", error);
    return {
      categorySlug: params.category,
      categoryName,
      categoryDescription,
      categories,
      skus: [],
      pagination: undefined,
      seoHead,
      listingHead,
    };
  }
};

import type { Category } from "@commercengine/storefront";
import { categorySeoHead, listingSeoHead } from "#lib/server/seo-head.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { EntryGenerator, PageServerLoad } from "./$types";

/**
 * Every catalog category is prerendered, not only the ones the crawler reaches: this header keeps
 * its category links in a menu that is closed at build time, and the sitemap and Markdown mirrors
 * list every category URL, so each one needs a page behind it.
 */
export const entries: EntryGenerator = async () => {
  const { data } = await serverStorefront.publicStorefront().catalog.listCategories();
  return (data?.categories ?? []).map((category) => ({ category: category.slug }));
};

export const load: PageServerLoad = async ({ params, url }) => {
  const sdk = serverStorefront.publicStorefront();

  // Resolve the canonical category name up front so it survives even when the
  // subsequent listSkus call throws — otherwise title/meta/OG/schema would
  // degrade to the raw slug on the error path.
  let displayName = params.category
    ? params.category.charAt(0).toUpperCase() + params.category.slice(1)
    : "All products";
  let categorySlug: string | null = null;
  let categoryId: string | undefined;
  let resolvedCategory: Category | undefined;

  try {
    const { data: catData } = await sdk.catalog.listCategories();
    const categories = catData?.categories ?? [];
    const resolved = categories.find((c) => c.slug === params.category || c.id === params.category);
    if (resolved?.name) displayName = resolved.name;
    categorySlug = resolved?.slug ?? null;
    categoryId = resolved?.id;
    resolvedCategory = resolved;
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: surface catalog fetch failures during build/prerender
    console.error("Failed to load categories:", error);
  }

  // A resolved category gets the package head; anything else keeps the layout's site-wide
  // Open Graph image (rendered whenever `seoHead` is absent), so its head has another name.
  const hint = { path: url.pathname, slug: params.category };
  const seoHead = resolvedCategory ? await categorySeoHead(resolvedCategory, hint) : null;
  const listingHead = seoHead ? null : listingSeoHead(displayName, hint);

  try {
    const { data: skusData } = await sdk.catalog.listSkus({
      page: 1,
      limit: 20,
      category_id: categoryId ? [categoryId] : undefined,
    });

    return {
      category: params.category,
      displayName,
      categorySlug,
      skus: skusData?.skus ?? [],
      pagination: skusData?.pagination,
      seoHead,
      listingHead,
    };
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: surface catalog fetch failures during build/prerender
    console.error("Failed to load category skus:", error);
    return {
      category: params.category,
      displayName,
      categorySlug,
      skus: [],
      pagination: undefined,
      seoHead,
      listingHead,
    };
  }
};

import type { Item, ProductDetail } from "@commercengine/storefront";
import { error } from "@sveltejs/kit";
import { productSeoHead } from "#lib/server/seo-head.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { EntryGenerator, PageServerLoad } from "./$types";

/**
 * Every product slug, so the static build prerenders every product page and not only those the
 * crawl happens to reach. The static adapter cannot run this load on demand, so a product missed
 * here would fall through to the fallback page.
 */
export const entries: EntryGenerator = async () => {
  const slugs: Array<{ slug: string }> = [];
  try {
    const sdk = serverStorefront.publicStorefront();
    let page = 1;
    for (let guard = 0; guard < 200; guard++) {
      const { data, error } = await sdk.catalog.listProducts({ page, limit: 100 });
      if (error) {
        // Keep the build green, but leave a visible signal: the crawl still reaches linked pages.
        // biome-ignore lint/suspicious/noConsole: surface catalog enumeration failures during build
        console.warn("[linea] product slug enumeration failed:", error);
        return slugs;
      }
      for (const product of data?.products ?? []) {
        slugs.push({ slug: product.slug || product.id });
      }
      const nextPage = data?.pagination?.next_page;
      if (!nextPage || nextPage === page) return slugs;
      page = nextPage;
    }
    // biome-ignore lint/suspicious/noConsole: surface a truncated enumeration during build
    console.warn(
      "[linea] product slug enumeration stopped at 200 pages; later products are not prerendered"
    );
  } catch (err) {
    // biome-ignore lint/suspicious/noConsole: surface catalog enumeration failures during build
    console.warn("[linea] product slug enumeration errored:", err);
  }
  return slugs;
};

export const load: PageServerLoad = async ({ params, url }) => {
  // Only a 404 means the product is absent. Any other failure is transient: the page renders its
  // unavailable state, kept out of the index, as Little Things and Soja do, rather than a 404
  // that would fail the static build.
  const unavailable = { product: null, similarItems: [] as Item[], seoHead: undefined };
  let product: ProductDetail | null = null;
  let similarItems: Item[] = [];

  try {
    const sdk = serverStorefront.publicStorefront();
    const [productResult, similarResult] = await Promise.all([
      sdk.catalog.getProductDetail({ product_id: params.slug }),
      sdk.catalog.listSimilarProducts({ product_id: [params.slug] }).catch(() => null),
    ]);

    if (productResult.error && productResult.response?.status !== 404) {
      // biome-ignore lint/suspicious/noConsole: surface catalog failures during build/prerender
      console.warn("[linea] product detail request failed:", productResult.error);
      return unavailable;
    }
    product = productResult.data?.product ?? null;
    similarItems = (similarResult?.data?.products ?? []) as Item[];
  } catch (err) {
    // biome-ignore lint/suspicious/noConsole: surface catalog failures during build/prerender
    console.error("[linea] product detail request errored:", err);
    return unavailable;
  }

  if (!product) throw error(404, "Product not found");

  return {
    product,
    similarItems,
    seoHead: await productSeoHead(product, { path: url.pathname, slug: params.slug }),
  };
};

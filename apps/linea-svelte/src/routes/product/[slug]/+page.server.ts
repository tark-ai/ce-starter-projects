import { error } from "@sveltejs/kit";
import { productSeoHead } from "#lib/server/seo-head.js";
import { serverStorefront } from "#lib/server/storefront.js";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, url }) => {
  const sdk = serverStorefront.publicStorefront();

  const [productResult, similarResult] = await Promise.all([
    sdk.catalog.getProductDetail({ product_id: params.slug }),
    sdk.catalog.listSimilarProducts({ product_id: [params.slug] }).catch(() => null),
  ]);

  if (productResult.error || !productResult.data?.product) {
    throw error(404, "Product not found");
  }

  const product = productResult.data.product;

  return {
    product,
    seoHead: await productSeoHead(product, { path: url.pathname, slug: params.slug }),
    similarItems: similarResult?.data?.products ?? [],
  };
};

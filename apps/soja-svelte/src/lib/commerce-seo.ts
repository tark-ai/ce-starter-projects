import { createCommerceSeo } from "@commercengine/seo";
import { commerceSeo } from "$lib/commerce-seo.config";
import { categoryDescription } from "$lib/seo";
import { serverStorefront } from "$lib/server/storefront";

/** Server-bound: holds a storefront client. Client code imports `$lib/commerce-seo.config`. */
export const seo = createCommerceSeo({
  ...commerceSeo,
  storefront: serverStorefront,
  // Keep the listing's own copy for categories that carry none.
  enrichCategory: (category) =>
    category.description ? {} : { description: categoryDescription(category.name) },
});

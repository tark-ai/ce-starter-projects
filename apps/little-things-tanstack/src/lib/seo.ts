import { createCommerceSeo } from "@commercengine/seo";
import { commerceSeo } from "@/lib/commerce-seo.config";
import { SITE_NAME } from "@/lib/constants";
import { storefront } from "@/lib/storefront";

/** The starter's line for a category the catalog gives no description. */
export function categoryDescription(name: string): string {
  return `Shop ${name} from ${SITE_NAME}. A tight, opinionated selection of everyday goods worth owning.`;
}

/** Server-bound: holds a storefront client. Client code imports `commerce-seo.config` instead. */
export const seo = createCommerceSeo({
  ...commerceSeo,
  storefront,
  // Editorial copy the catalog lacks, applied to every surface (head, JSON-LD, Markdown) at once.
  enrichCategory: (category) =>
    category.description ? {} : { description: categoryDescription(category.name) },
});

import { createCommerceSeo } from "@commercengine/seo";
import { commerceSeo } from "@/lib/commerce-seo.config";
import { PLP_COPY } from "@/lib/site-content";
import { storefront } from "@/lib/storefront";

/** Server-bound: holds a storefront client. Client code imports `commerce-seo.config` instead. */
export const seo = createCommerceSeo({
  ...commerceSeo,
  storefront,
  // Editorial copy the catalog lacks, applied to every surface (head, JSON-LD, Markdown) at once.
  enrichCategory: (category) => (category.description ? {} : { description: PLP_COPY.subtitle }),
});

/**
 * Copy for a catalog category that has no description of its own, and the `enrichCategory` hook
 * that applies it. Plain JavaScript so `scripts/generate-seo-assets.mjs` imports the same hook as
 * the rendered pages, and a category's Markdown mirror describes it as its page does.
 */

/** The listing subtitle, which is also the copy for a category without a description. */
export const PLP_SUBTITLE =
  "Our most popular formulations. Renowned for their luxurious sensation on skin and organic formulas.";

/**
 * @param {string} _name
 * @returns {string}
 */
export function categoryDescription(_name) {
  return PLP_SUBTITLE;
}

/**
 * `enrichCategory` for `createCommerceSeo`: the catalog's own description wins when it has one.
 * @param {{ name: string; description?: string | null }} category
 * @returns {{ description?: string }}
 */
export function enrichCategory(category) {
  return category.description ? {} : { description: categoryDescription(category.name) };
}

/**
 * Copy for a catalog category that has no description of its own, and the `enrichCategory` hook
 * that applies it. Plain JavaScript so `scripts/generate-seo-assets.mjs` imports the same hook as
 * the rendered pages, and a category's Markdown mirror describes it as its page does.
 */

/**
 * @param {string} name
 * @returns {string}
 */
export function categoryDescription(name) {
  return `${name} at LINEA. Discover our curated collection of minimalist jewelry crafted for the modern individual.`;
}

/**
 * `enrichCategory` for `createCommerceSeo`: the catalog's own description wins when it has one.
 * @param {{ name: string; description?: string | null }} category
 * @returns {{ description?: string }}
 */
export function enrichCategory(category) {
  return category.description ? {} : { description: categoryDescription(category.name) };
}

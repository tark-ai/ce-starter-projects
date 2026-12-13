import { C as table, S as singleLine, _ as markdownFrontmatter, b as routeSpaceEntries, c as organizationJsonLd, d as absoluteUrl, f as attributeValue, g as htmlToPlainText, h as formatMoney, i as productHeadFromContext, l as productJsonLd, n as createCategoryHead, o as breadcrumbJsonLd, p as escapeMarkdown, r as createProductHead, s as categoryJsonLd, t as categoryHeadFromContext, u as websiteJsonLd, v as markdownUrl, x as sameDocumentUrl, y as optionValues } from "./head_D9lE_1J-.mjs";
import { n as serverStorefront } from "./storefront_BAILINrd.mjs";
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/markdown.mjs
/**
* Resolve the link target for a variant row.
*
* A variant only gets a Markdown link when that Markdown actually exists: either the generator
* declared a published mirror, or the variant route resolves to the very same document -- same
* origin and pathname, differing only by query or fragment -- so the product's own `.md` file
* already serves it. Anything else links the HTML variant URL rather than advertising a file
* nobody emitted.
*/
/**
* The link to publish for a listed item.
*
* Same rule as {@link variantLink}: a `.md` mirror is emitted per *product*, so a variant only has
* one when its route resolves to the product's own document — a query-string variant such as
* `?variant=blue`. A path-based variant route such as `/p/tee/blue` has no mirror, and linking
* `/p/tee/blue.md` would advertise a 404 from the very documents `llms.txt` points agents at.
*
* The product URL is resolved once per product and reused, so a listing of many variants of a few
* products costs a handful of extra route resolutions rather than one per row.
*/
async function listedItemLink(item, itemUrl, resolveProductUrl, cache) {
	if (!item.variant_id) return markdownUrl(itemUrl);
	if (!cache.has(item.product_id)) cache.set(item.product_id, await resolveProductUrl({
		...item,
		variant_id: null,
		variant_slug: ""
	}));
	const productUrl = cache.get(item.product_id);
	const mirror = markdownUrl(itemUrl);
	return productUrl && sameDocumentUrl(mirror, markdownUrl(productUrl)) ? mirror : itemUrl;
}
function variantLink(variantId, variantUrl, context) {
	const declared = context.variantMarkdownUrls?.[variantId];
	if (declared) return declared;
	if (!context.markdownUrl) return variantUrl;
	const mirror = markdownUrl(variantUrl);
	return sameDocumentUrl(mirror, context.markdownUrl) ? mirror : variantUrl;
}
function productToMarkdown(product, context) {
	const title = context.title ?? product.name;
	const sections = [
		markdownFrontmatter({
			title,
			canonical_url: context.canonicalUrl,
			markdown_url: context.markdownUrl,
			type: "product"
		}),
		"",
		`# ${escapeMarkdown(title)}`,
		"",
		"## Product Information",
		""
	];
	sections.push(`- **Product ID**: ${product.id}`);
	if (product.sku) sections.push(`- **SKU**: ${escapeMarkdown(product.sku)}`);
	sections.push(`- **Type**: ${product.product_type}`);
	sections.push(`- **Available**: ${product.stock_available ? "Yes" : "No"}`);
	if (product.categories.length) sections.push(`- **Categories**: ${escapeMarkdown(product.categories.map((category) => category.name).join(", "))}`);
	if (product.reviews_count > 0) sections.push(`- **Rating**: ${(product.reviews_rating_sum / product.reviews_count).toFixed(1)} out of 5 (${product.reviews_count} reviews)`);
	const { pricing } = product;
	if (pricing) {
		sections.push("", "## Pricing", "", `- **Price**: ${formatMoney(pricing.selling_price, pricing.currency)}`);
		if (pricing.listing_price > pricing.selling_price) {
			const saving = pricing.listing_price - pricing.selling_price;
			const percent = Math.round(saving / pricing.listing_price * 100);
			sections.push(`- **List Price**: ${formatMoney(pricing.listing_price, pricing.currency)}`);
			sections.push(`- **Savings**: ${formatMoney(saving, pricing.currency)} (${percent}% off)`);
		}
	}
	const description = context.description ?? product.description ?? product.short_description;
	if (description) sections.push("", "## Description", "", escapeMarkdown(htmlToPlainText(description)));
	if (product.variant_options?.length) {
		sections.push("", "## Options", "");
		for (const option of product.variant_options) sections.push(`- **${escapeMarkdown(option.name)}**: ${optionValues(option).map(escapeMarkdown).join(", ")}`);
	}
	if (product.attributes.length) {
		sections.push("", "## Attributes", "");
		for (const attribute of product.attributes) sections.push(`- **${escapeMarkdown(attribute.name)}**: ${escapeMarkdown(attributeValue(attribute))}`);
	}
	if (product.has_variant && product.variants.length) {
		const axes = product.variant_options ?? [];
		const rows = product.variants.map((variant) => {
			const variantUrl = context.variantUrls?.[variant.id];
			return [
				variantUrl ? `[${escapeMarkdown(variant.name ?? "-")}](${variantLink(variant.id, variantUrl, context)})` : escapeMarkdown(variant.name ?? "-"),
				...axes.map((axis) => {
					const associated = variant.associated_options[axis.key];
					if (!associated) return "-";
					return escapeMarkdown(typeof associated.value === "string" ? associated.value : associated.value.name);
				}),
				escapeMarkdown(variant.sku ?? "-"),
				variant.pricing ? formatMoney(variant.pricing.selling_price, variant.pricing.currency) : "-",
				variant.stock_available ? "Yes" : "No"
			];
		});
		sections.push("", "## Variants", "", table([
			"Variant",
			...axes.map((axis) => escapeMarkdown(axis.name)),
			"SKU",
			"Price",
			"Available"
		], rows));
	}
	if (product.images.length) sections.push("", "## Images", "", ...product.images.map((image) => `- ${image.url_standard}`));
	if (product.tags?.length) sections.push("", "## Tags", "", product.tags.map(escapeMarkdown).join(", "));
	sections.push("", "## Sitemap", "", "See the full [sitemap](/sitemap.md) for all storefront pages.", "", "---", "", `*URL: ${context.canonicalUrl}*`);
	if (pricing) sections.push(`*Currency: ${pricing.currency}*`);
	return sections.join("\n");
}
async function categoryToMarkdown({ category, products, context, productUrl }) {
	const title = context.title ?? category.name;
	const sections = [
		markdownFrontmatter({
			title,
			canonical_url: context.canonicalUrl,
			markdown_url: context.markdownUrl,
			type: "category"
		}),
		"",
		`# ${escapeMarkdown(title)}`,
		"",
		"## Category Information",
		"",
		`- **Category ID**: ${category.id}`,
		`- **Products Listed**: ${products.length}`,
		""
	];
	const description = context.description ?? category.description;
	if (description) sections.push("## Description", "", escapeMarkdown(htmlToPlainText(description)), "");
	sections.push("## Products", "");
	if (!products.length) sections.push("_No products in this category._");
	else {
		const rows = [];
		const productUrlCache = /* @__PURE__ */ new Map();
		for (const item of products) {
			const url = await productUrl(item);
			rows.push([
				escapeMarkdown(singleLine(item.variant_name ? `${item.product_name} — ${item.variant_name}` : item.product_name)),
				escapeMarkdown(item.sku ?? "-"),
				item.pricing ? formatMoney(item.pricing.selling_price, item.pricing.currency) : "-",
				item.stock_available ? "Yes" : "No",
				url ? await listedItemLink(item, url, productUrl, productUrlCache) : "-"
			]);
		}
		sections.push(table([
			"Name",
			"SKU",
			"Price",
			"Available",
			"URL"
		], rows));
	}
	sections.push("", "## Sitemap", "", "See the full [sitemap](/sitemap.md) for all storefront pages.", "", "---", "", `*URL: ${context.canonicalUrl}*`);
	return sections.join("\n");
}
/**
* @param searchPath Search page path, or `null` when the storefront has no search page. The Browse
*   section is then omitted entirely rather than advertising an endpoint that 404s — `llms.txt`
*   exists to tell an agent what it can do here, so a wrong entry costs more than a missing one.
*/
async function llmsTxt(site, categories, categoryUrl, searchPath = "/search") {
	const summary = site.description ?? `Online storefront powered by Commerce Engine. Product${searchPath ? ", category, and search" : " and category"} pages may provide structured Markdown when requested with Accept: text/markdown.`;
	const sections = [
		`# ${escapeMarkdown(site.name)}`,
		"",
		`> ${escapeMarkdown(summary)}`,
		""
	];
	if (searchPath) sections.push("## Browse", "", `- [Search](${site.url.replace(/\/+$/, "")}${searchPath}): Search the product catalog.`, "");
	const entries = [];
	for (const category of categories) {
		const url = await categoryUrl(category);
		if (!url) continue;
		const summary = category.description ? `: ${escapeMarkdown(singleLine(category.description, 200))}` : "";
		entries.push(`- [${escapeMarkdown(category.name)}](${url.endsWith(".md") ? url : `${url.replace(/\/$/, "")}.md`})${summary}`);
	}
	if (entries.length) sections.push("## Categories", "", ...entries, "");
	const origin = site.url.replace(/\/+$/, "");
	sections.push("## Discovery", "", `- [Sitemap](${origin}/sitemap.xml): Complete URL index.`, `- [Robots](${origin}/robots.txt): Crawl policy.`, "");
	return sections.join("\n");
}
/**
* @param productUrls Public URL per result, variant-specific where the item is a variant.
* @param context.baseProductUrls The owning *product* URL per result. Supplied so a variant row
*   only links a `.md` mirror when one exists — see {@link listedItemLink}. Omit and variant rows
*   link their HTML URL, which is always correct if less useful.
*/
function searchToMarkdown(query, products, productUrls, context) {
	const rows = products.map((item, index) => {
		const url = productUrls[index];
		let link = "-";
		if (url) {
			const base = context?.baseProductUrls?.[index];
			const mirror = markdownUrl(url);
			link = !item.variant_id || base && sameDocumentUrl(mirror, markdownUrl(base)) ? mirror : url;
		}
		return [
			escapeMarkdown(item.variant_name ? `${item.product_name} — ${item.variant_name}` : item.product_name),
			escapeMarkdown(item.sku ?? "-"),
			item.pricing ? formatMoney(item.pricing.selling_price, item.pricing.currency) : "-",
			item.stock_available ? "Yes" : "No",
			link
		];
	});
	return [
		markdownFrontmatter({
			title: `Search: ${query}`,
			canonical_url: context?.canonicalUrl,
			markdown_url: context?.markdownUrl,
			type: "search"
		}),
		"",
		`# Search`,
		"",
		`- **Query**: ${escapeMarkdown(query)}`,
		`- **Results**: ${products.length}`,
		"",
		"## Products",
		"",
		rows.length ? table([
			"Name",
			"SKU",
			"Price",
			"Available",
			"URL"
		], rows) : "_No matching products._",
		"",
		"## Sitemap",
		"",
		"See the full [sitemap](/sitemap.md) for all storefront pages.",
		""
	].join("\n");
}
/**
* @param truncated Set when the index does not list everything, so the document says so. A reader
*   cannot tell a complete sitemap from a clipped one by looking at it, and an agent that assumes
*   completeness concludes the missing pages do not exist.
*/
function sitemapToMarkdown(site, entries, truncated) {
	const sections = [
		markdownFrontmatter({
			title: `${site.name} Sitemap`,
			canonical_url: `${site.url.replace(/\/$/, "")}/sitemap.md`,
			type: "sitemap"
		}),
		"",
		"# Sitemap",
		""
	];
	if (truncated && truncated.listed < truncated.total) {
		const claim = truncated.unit === "routes" ? `${truncated.listed} of ${truncated.total} routes are listed here.` : `Traversal stopped after ${truncated.listed} of ${truncated.total} catalog products; pages beyond that are omitted.`;
		const pointer = truncated.sitemapXmlUrl ? ` The complete set is published in [sitemap.xml](${truncated.sitemapXmlUrl}).` : "";
		sections.push(`> **Partial index.** ${claim}${pointer}`, "");
	}
	for (const type of [
		"root",
		"category",
		"product"
	]) {
		const matches = entries.filter((entry) => entry.type === type);
		if (!matches.length) continue;
		sections.push(`## ${type === "root" ? "Store" : type === "category" ? "Categories" : "Products"}`, "");
		for (const entry of matches) sections.push(`- [${escapeMarkdown(entry.title)}](${entry.url})`);
		sections.push("");
	}
	return sections.join("\n");
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/routes/paths.mjs
/**
* Reject a path that would resolve off this site.
*
* `//evil.example/x` and `/\evil.example/x` are *network-path references*: they begin with a slash,
* so a `startsWith("/")` check passes them, and then `new URL(path, origin)` resolves them against
* the attacker's host instead of the storefront's. Everything this package emits goes through that
* resolution — canonicals, sitemap entries, the URLs handed to agents — so one accepted here is a
* cross-origin canonical on every page. The backslash form matters because the URL parser treats
* `\` as `/` for http(s).
*
* Applied to route bases and the search path, which are configuration rather than catalog data and
* so are checked once, at construction, rather than at every resolution.
*/
/**
* The site origin, checked once, because every URL built from it inherits whatever is wrong with it.
*
* A path is refused because absolutizing a leading-slash path against the origin silently drops it:
* `https://a.example/store` would publish `https://a.example/products/x`. The rest are refused
* because they are *kept* — credentials, query and fragment all survive into canonicals, sitemap
* entries and the URLs handed to agents, and `https://user:pass@shop.example/products/x` in a public
* sitemap is a leaked credential rather than a cosmetic flaw.
*
* Returns the **parsed** origin, not the caller's string. `new URL()` tolerates surrounding
* whitespace and an uppercase host, so carrying the raw value forward means every later `new URL()`
* re-parses it and `" https://shop.example"` passes construction only to throw on first use.
*
* Named explicitly, because `new URL()` alone reports `TypeError: Invalid URL` with no indication of
* which value was wrong — and this one is usually assembled from an env var, so the raw error sends
* you looking in the wrong place. `NEXT_PUBLIC_URL=example.com` prefixed to `https://www.example.com`
* is fine; the same prefix on `127.0.0.1:3000` is not.
*
* Lives here beside the path helpers so `@commercengine/ai` can hold an identical copy: the two
* packages must describe the same URLs, and a drift test compares them.
*/
function normalizeSiteOrigin(siteUrl, what = "site.url") {
	const trimmed = siteUrl.replace(/\/+$/, "");
	let url;
	try {
		url = new URL(trimmed);
	} catch {
		throw new RangeError(`${what} must be an absolute origin such as "https://acme.example"; got ${JSON.stringify(siteUrl)}.`);
	}
	if (url.protocol !== "https:" && url.protocol !== "http:") throw new RangeError(`${what} must be an http or https origin; got ${JSON.stringify(siteUrl)}. Every URL built from it inherits this scheme.`);
	if (url.username || url.password) throw new RangeError(`${what} must not carry credentials: they would be published in canonicals, sitemaps and the URLs handed to agents.`);
	if (url.search || url.hash) throw new RangeError(`${what} must be an origin without a query or fragment; got ${JSON.stringify(siteUrl)}.`);
	if (url.pathname !== "/") throw new RangeError(`${what} must be an origin without a path; got ${JSON.stringify(siteUrl)}. Sub-path deployments are not supported: every emitted URL would drop "${url.pathname}".`);
	return url.origin;
}
var DOT_SEGMENT = /(?:^|\/)\.\.?(?:\/|$)/;
function assertDecodedPathSegments(path, value, what) {
	for (const segment of path.split("/")) {
		let decoded;
		try {
			decoded = decodeURIComponent(segment);
		} catch {
			throw new RangeError(`${what} has malformed percent-encoding; got ${JSON.stringify(value)}.`);
		}
		if (decoded === "." || decoded === "..") throw new RangeError(`${what} must not contain "." or ".." segments; got ${JSON.stringify(value)}. URL parsing resolves them away, so the emitted URL and the route matcher would disagree.`);
		if (decoded.includes("/") || decoded.includes("\\")) throw new RangeError(`${what} must not contain an encoded slash or backslash; got ${JSON.stringify(value)}. Frameworks decode route segments before matching, so the emitted URL and the route matcher would disagree.`);
	}
}
function assertLocalPath(value, what) {
	if (!value.startsWith("/")) throw new RangeError(`${what} must be a path beginning with "/"; got ${JSON.stringify(value)}. A bare segment concatenates onto the origin and produces a URL nothing serves.`);
	if (value[1] === "/" || value[1] === "\\") throw new RangeError(`${what} must be a path on this site; got ${JSON.stringify(value)}, which resolves to another origin. A leading "//" or "/\\" is a network-path reference, not a local path.`);
	if (value.includes("#")) throw new RangeError(`${what} must not carry a fragment; got ${JSON.stringify(value)}. A fragment never reaches the server.`);
	const [path = "", ...query] = value.split("?");
	if (path.includes("\\")) throw new RangeError(`${what} must not contain a backslash; got ${JSON.stringify(value)}. URL parsing rewrites "\\" to "/", so the emitted URL and the route matcher would disagree.`);
	if (DOT_SEGMENT.test(path)) throw new RangeError(`${what} must not contain "." or ".." segments; got ${JSON.stringify(value)}. URL parsing resolves them away, so the emitted URL and the route matcher would disagree.`);
	assertDecodedPathSegments(path, value, what);
	const canonical = new URL(path, "https://route.invalid").pathname;
	return query.length ? `${canonical}?${query.join("?")}` : canonical;
}
/**
* The configured search path, or `null` when the storefront declares it has no search page.
*
* `search ?? DEFAULT_SEARCH_PATH` cannot express "no search page" -- `??` treats `null` and
* `undefined` alike, so an explicit opt-out silently becomes the default. Every surface that
* mentions search resolves it through here so they agree.
*
* The pathname is normalized here too, because two surfaces derive different things from it: a
* `.md` mirror is built by `markdownUrl`, which strips a trailing slash, while the request handler
* and the Next.js rewrites match the raw value. Left unnormalized, `"/search/"` advertised
* `/search.md` and served `/search/.md` — the one endpoint the package named was the one it would
* not answer. A query survives, since a storefront may genuinely search at `/search?type=all`.
*/
function resolveSearchPath(search) {
	if (search === null) return null;
	const [rawPath = "", ...query] = assertLocalPath((search ?? "/search").trim(), "routes.search").split("?");
	const path = rawPath.replace(/\/+$/, "");
	if (!path) throw new RangeError(`routes.search must name a page, not the site root; got ${JSON.stringify(search)}. Use \`search: null\` for a storefront with no search page.`);
	const lastSegment = path.split("/").at(-1);
	let decodedSegment;
	try {
		decodedSegment = decodeURIComponent(lastSegment);
	} catch {
		throw new RangeError(`routes.search has malformed percent-encoding; got ${JSON.stringify(search)}.`);
	}
	if (decodedSegment.endsWith(".md")) throw new RangeError(`routes.search ends in the reserved ".md" mirror suffix; got ${JSON.stringify(search)}. The HTML search page and its Markdown representation must have distinct paths.`);
	return query.length ? `${path}?${query.join("?")}` : path;
}
/**
* Normalize a base segment to a leading slash with no trailing slash.
*
* Validated here rather than at each call site because every consumer funnels through this —
* `routePrefix`, the path builders, the request matcher, the manifest and the Next.js rewrites — so
* a base that would resolve off-site is refused once for all of them.
*/
function normalizeBase(base) {
	const trimmed = base.trim().replace(/\/+$/, "");
	const value = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
	if (value.includes("?")) throw new RangeError(`A route base must not carry a query; got ${JSON.stringify(base)}.`);
	return assertLocalPath(value, "A route base");
}
/**
* The route prefix used when appending a child segment. Root has no extra prefix.
*
* Exported so every consumer that concatenates onto a base -- paths, matchers, and the robots
* policy's faceted rules -- shares one root-aware answer. `normalizeBase("/")` is `"/"`, so
* appending to it directly yields a doubled slash that matches nothing.
*/
function routePrefix(base) {
	const normalized = normalizeBase(base);
	return normalized === "/" ? "" : normalized;
}
/** The default public path for a product, optionally selecting a variant. */
function productPath(base, productSlug, variantSlug) {
	const path = `${routePrefix(base)}/${productSlug}`;
	return variantSlug ? `${path}?variant=${encodeURIComponent(variantSlug)}` : path;
}
/** The default public path for a category. */
function categoryPath(base, slug) {
	return `${routePrefix(base)}/${slug}`;
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/types.mjs
function getPublicStorefront(storefront) {
	return "publicStorefront" in storefront ? storefront.publicStorefront() : storefront.public();
}
/**
* A `routes.*` resolver returned `null` for an entity something is trying to render.
*
* `null` means "this entity has no public route", and every surface honours that -- but they cannot
* all honour it the same way, because listing an entity and *being* an entity's page are different
* situations:
*
* | Surface | `null` behaviour |
* |---|---|
* | Sitemaps (`.xml` and `.md`), category listings, `llms.txt` | Entry omitted |
* | Static generation (`createCommerceSeoStaticAssets`) | Asset skipped |
* | Request handler (`handleProductMarkdown`, and the Astro/SvelteKit/TanStack middleware) | Caught, served as `404` |
* | Next.js `createProductMetadata` / `createCategoryMetadata` | Caught, returns `noindex` metadata |
* | `productContext` / `productHead` / `productJsonLd` / `productMarkdown` called directly | **Thrown** |
*
* The last row is the one to know about: a page component that resolves a context itself must
* decide what an unrouted entity means for that page -- a `404`, a redirect, or a `noindex` render.
* The package cannot pick for you, so it raises this rather than inventing a URL.
*/
var CommerceSeoRouteError = class extends Error {
	resource;
	identifier;
	constructor(resource, identifier) {
		super(`No public ${resource} route resolved for ${identifier}`);
		this.resource = resource;
		this.identifier = identifier;
		this.name = "CommerceSeoRouteError";
	}
};
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/routes/records.mjs
function assertIdentifier(value, field, required = false) {
	if (value === void 0) {
		if (required) throw new RangeError(`${field} is required.`);
		return;
	}
	if (typeof value !== "string") throw new RangeError(`${field} must be a string.`);
	if (!value.trim()) throw new RangeError(`${field} cannot be empty or whitespace-only.`);
}
/** Validate identifiers before any of them become map keys. */
function assertRouteRecordIdentifiers(record) {
	if (record.kind === "product") {
		assertIdentifier(record.productId, "Product route productId", true);
		assertIdentifier(record.productSlug, "Product route productSlug");
		return;
	}
	assertIdentifier(record.categoryId, "Category route categoryId");
	assertIdentifier(record.categorySlug, "Category route categorySlug");
	if (record.categoryId === void 0 && record.categorySlug === void 0) throw new RangeError("A category route must declare categoryId, categorySlug, or both.");
}
function indexCategoryRouteAliases(records) {
	const categoryIdsBySlug = /* @__PURE__ */ new Map();
	for (const record of records) {
		if (record.kind !== "category") continue;
		assertRouteRecordIdentifiers(record);
		if (record.categoryId === void 0 || record.categorySlug === void 0) continue;
		const claimed = categoryIdsBySlug.get(record.categorySlug);
		if (claimed !== void 0 && claimed !== record.categoryId) throw new RangeError(`Category identifier ${JSON.stringify(record.categorySlug)} is claimed by two different categories (${claimed} and ${record.categoryId}).`);
		categoryIdsBySlug.set(record.categorySlug, record.categoryId);
	}
	const byId = /* @__PURE__ */ new Map();
	const bySlug = /* @__PURE__ */ new Map();
	const idsByKey = /* @__PURE__ */ new Map();
	const slugsByKey = /* @__PURE__ */ new Map();
	const keyFor = (record) => {
		if (record.categoryId !== void 0) return `id:${record.categoryId}`;
		const bridged = categoryIdsBySlug.get(record.categorySlug);
		return bridged === void 0 ? `slug:${record.categorySlug}` : `id:${bridged}`;
	};
	const index = (aliases, alias, key) => {
		if (alias === void 0) return;
		const claimed = aliases.get(alias);
		if (claimed !== void 0 && claimed !== key) throw new RangeError(`Category identifier ${JSON.stringify(alias)} is claimed by two different categories (${claimed} and ${key}).`);
		aliases.set(alias, key);
	};
	for (const record of records) {
		if (record.kind !== "category") continue;
		const key = keyFor(record);
		index(byId, record.categoryId, key);
		index(bySlug, record.categorySlug, key);
		if (record.categoryId !== void 0) {
			const ids = idsByKey.get(key) ?? /* @__PURE__ */ new Set();
			ids.add(record.categoryId);
			idsByKey.set(key, ids);
		}
		if (record.categorySlug !== void 0) {
			const slugs = slugsByKey.get(key) ?? /* @__PURE__ */ new Set();
			slugs.add(record.categorySlug);
			slugsByKey.set(key, slugs);
		}
	}
	const keysFor = (ref) => {
		const idKey = typeof ref === "string" ? byId.get(ref) : ref.id === void 0 ? void 0 : byId.get(ref.id);
		const slugKey = typeof ref === "string" ? bySlug.get(ref) : ref.slug === void 0 ? void 0 : bySlug.get(ref.slug);
		const distinct = [...new Set([idKey, slugKey].filter((key) => key !== void 0))];
		if (typeof ref === "string") return distinct.length > 1 ? [] : distinct;
		if (idKey !== void 0 && slugKey !== void 0 && idKey !== slugKey) {
			const knownSlugs = slugsByKey.get(idKey);
			const knownIds = idsByKey.get(slugKey);
			if (knownSlugs?.size && !knownSlugs.has(ref.slug) || knownIds?.size && !knownIds.has(ref.id)) return [];
		}
		return distinct;
	};
	return {
		byId,
		bySlug,
		keyFor,
		keysFor
	};
}
/**
* The normalization every record passes through before it is indexed.
*
* Written once, here, because a manifest is a set of *keys*: if two callers spell one path
* differently — a trailing slash, a percent-encoded accent — they address different records and
* every lookup between them misses. Normalizing at construction makes the spelling irrelevant
* everywhere downstream.
*
* | Input | Result |
* |---|---|
* | `products/x` | `/products/x` — leading slash enforced |
* | `/products/x/` | `/products/x` — trailing slash stripped |
* | `/products//x` | `/products/x` — repeated separators collapsed |
* | `/products/caf%C3%A9` | `/products/café` — stored decoded, re-encoded on output |
* | `/products/%2E%2E` | **rejected** — URL parsing would resolve it outside the configured base |
* | `/products/x?variant=b` | **rejected** — a record is a path; variants are applied by `variantPath` |
* | `/products/x#tab` | **rejected** — same reason |
*/
function normalizeRoutePath(path) {
	const raw = path.trim();
	if (!raw) throw new RangeError("Route record path cannot be empty.");
	if (raw.includes("?") || raw.includes("#")) throw new RangeError(`Route record path cannot carry a query or fragment: ${JSON.stringify(path)}. A record names a page; variant selection is applied by the manifest's \`variantPath\`.`);
	const segments = raw.split("/").filter(Boolean).map((segment) => {
		let decoded;
		try {
			decoded = decodeURIComponent(segment);
		} catch {
			throw new RangeError(`Route record path has malformed percent-encoding: ${JSON.stringify(path)}.`);
		}
		if (decoded === "." || decoded === "..") throw new RangeError(`Route record path cannot contain "." or ".." segments: ${JSON.stringify(path)}. URL parsing resolves them away, so the emitted URL and the route matcher would disagree.`);
		return decoded;
	});
	if (!segments.length) throw new RangeError(`Route record path must name a page, not the site root: ${JSON.stringify(path)}.`);
	return `/${segments.join("/")}`;
}
/** Re-encode a normalized path for emission. Slugs are unaffected; anything exotic round-trips. */
function encodeRoutePath(path) {
	return path.split("/").map((segment, index) => index === 0 ? segment : encodeURIComponent(segment)).join("/");
}
/**
* Check a normalized path against the base its kind is mounted at, and return the route segment.
*
* Two properties are enforced, and both exist because the manifest is not the only thing that has
* to agree with these paths:
*
* 1. **The path must sit under the configured base.** `routes.productBase` drives the request
*    handler's matcher, the Next.js rewrites and the robots policy. A record at `/shop/x` while the
*    base is `/products` resolves outbound and then 404s inbound, which is worse than not resolving.
* 2. **The remainder must be a single segment.** `routePattern` is `^<base>/([^/]+?)(?:\.md)?$` and
*    the Next rewrites are `:slug`, so nested CMS paths are unroutable across the whole stack.
*    Rejecting them here is honest; supporting them is a change to the matcher, the rewrites and
*    static generation together.
*/
function routeSegment(path, base, kind) {
	const prefix = routePrefix(base);
	const encodedPath = encodeRoutePath(path);
	const remainder = prefix === "" ? encodedPath : encodedPath.startsWith(`${prefix}/`) ? encodedPath.slice(prefix.length) : null;
	if (remainder === null) throw new RangeError(`${kind} route ${JSON.stringify(encodedPath)} is not under the configured base ${JSON.stringify(prefix || "/")}. Either move the page or set \`${kind}Base\` to match — the request handler and the framework rewrites both key off that base.`);
	const segment = remainder.slice(1);
	if (segment.includes("/")) throw new RangeError(`${kind} route ${JSON.stringify(encodedPath)} is nested below its base. Nested routes are not supported: the request matcher captures a single segment and the framework rewrites are \`:slug\`, so this path would resolve outbound and 404 inbound.`);
	const decoded = decodeURIComponent(segment);
	if (decoded.endsWith(".md")) throw new RangeError(`${kind} route ${JSON.stringify(encodedPath)} ends in the reserved ".md" mirror suffix. The HTML page and its Markdown representation must have distinct paths.`);
	return decoded;
}
/** The catalog slug a record says its entity has, whichever kind of record it is. */
function catalogSlug(record) {
	return record.kind === "product" ? record.productSlug : record.categorySlug;
}
/**
* Rank an entity's routes, primary first.
*
* Three tiers, and the middle one is the one that normally decides:
*
* | | Rule | When it applies |
* |---|---|---|
* | 1 | exactly one `primary: true` | a storefront overrides the convention below |
* | 2 | **the page the catalog names** — segment equals `productSlug` / `categorySlug` | the normal case |
* | 3 | lexically first by path, reported by `conflicts()` | nothing named a page |
*
* Tier 2 exists because a storefront whose URLs are CMS slugs is already maintaining this
* correspondence: the catalog carries a slug per product, and the page named after it is the
* general page for that product, while the others are keyword landing pages that should stay entry
* points rather than link targets. Reading the answer out of the catalog beats asking an integrator
* to restate it, and it costs nothing — a record that carries its entity's slug has said it.
*
* Tier 3 is lexical rather than input order, which matters more than it looks: input order *is* CMS
* response order, so "first wins" would only trade an arbitrary-last answer for an arbitrary-first
* one, and a link would move when an editor reordered a list. It is still a guess, which is why
* reaching it is reported.
*
* Two records marked primary is a construction error — a contradiction, not a default to resolve.
* Two records *named* by the catalog is not: the entity has conflicting slugs, so tier 2 abstains
* and the group falls to tier 3 like any other undecided one.
*/
function selectPrimary(routes) {
	const marked = routes.filter(({ record }) => record.primary === true);
	if (marked.length > 1) throw new RangeError(`Several routes are marked primary for one entity: ${marked.map(({ record }) => encodeRoutePath(record.path)).join(", ")}. Exactly one route can be the one ordinary links use.`);
	const byPath = [...routes].sort((a, b) => a.record.path < b.record.path ? -1 : a.record.path > b.record.path ? 1 : 0).map(({ record }) => record);
	const lead = (primary) => ({
		ordered: [primary, ...byPath.filter((record) => record !== primary)],
		declared: true
	});
	if (marked.length === 1) return lead(marked[0].record);
	const named = routes.filter(({ record, segment }) => catalogSlug(record) === segment);
	if (named.length === 1) return lead(named[0].record);
	return {
		ordered: byPath,
		declared: routes.length <= 1
	};
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/environment.mjs
var DEFAULT_PRODUCTION_BRANCHES = ["main", "master"];
function readEnv(explicit) {
	if (explicit) return explicit;
	return typeof process !== "undefined" && process.env ? process.env : {};
}
/**
* Resolve the current deployment environment.
*
* Returns `"unknown"` rather than guessing when no platform signal is present, so callers can
* decide the safe default for their concern instead of inheriting one.
*/
function detectDeploymentEnvironment(options = {}) {
	const env = readEnv(options.env);
	const vercel = env.VERCEL_ENV;
	if (vercel === "production" || vercel === "preview" || vercel === "development") return vercel;
	if (env.NETLIFY || env.CONTEXT === "deploy-preview" || env.CONTEXT === "branch-deploy") {
		if (env.CONTEXT === "production") return "production";
		if (env.CONTEXT === "deploy-preview" || env.CONTEXT === "branch-deploy") return "preview";
		if (env.CONTEXT === "dev") return "development";
	}
	if (env.CF_PAGES || env.WORKERS_CI) {
		const branch = env.CF_PAGES_BRANCH ?? env.WORKERS_CI_BRANCH;
		if (branch === void 0) return "unknown";
		return (options.productionBranches ?? DEFAULT_PRODUCTION_BRANCHES).includes(branch) ? "production" : "preview";
	}
	if (env.NODE_ENV === "production") return "production";
	if (env.NODE_ENV === "development") return "development";
	return "unknown";
}
/** Whether this deployment is the canonical production site. Anything unproven is not. */
function isProductionDeployment(options = {}) {
	return detectDeploymentEnvironment(options) === "production";
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/routes/manifest.mjs
/** Normalize a route-list result without rebuilding a manifest an adapter already owns. */
function asCommerceRouteManifest(declared, options) {
	const productBase = normalizeBase(options.productBase ?? "/products");
	const categoryBase = normalizeBase(options.categoryBase ?? "/category");
	if (Array.isArray(declared)) return createCommerceRouteManifest(declared, {
		productBase,
		categoryBase
	});
	if (declared.productBase !== productBase || declared.categoryBase !== categoryBase) throw new RangeError(`routes.list returned a manifest built for product/category bases ${JSON.stringify(declared.productBase)} and ${JSON.stringify(declared.categoryBase)}, but this SEO instance uses ${JSON.stringify(productBase)} and ${JSON.stringify(categoryBase)}. Build the manifest with the same route bases.`);
	return declared;
}
function defaultVariantPath(path, variantSlug) {
	return `${path}?variant=${encodeURIComponent(variantSlug)}`;
}
/**
* Index a set of route records into a manifest.
*
* Construction is where every ambiguity is settled, so that resolution never has to guess:
* paths are normalized, checked against their base, and rejected if two records claim one path or
* one entity claims two primaries. Where an entity has several pages, the one the catalog names —
* the page whose slug equals the product's or category's own slug — leads, so the ordinary case
* needs no configuration at all. What remains genuinely undecidable is ranked deterministically and
* reported through {@link CommerceRouteManifest.conflicts}.
*
* ```ts
* const manifest = createCommerceRouteManifest(records, { productBase: "/products" });
* manifest.productPath(item);                    // primary link, synchronously
* manifest.productRoutes(item.product_id);       // every page, for discovery
* manifest.resolveProduct("knee-pain-relief");   // inbound
* ```
*
* **Visual-editing CMSs need their values cleaned first.** DatoCMS, Sanity and Contentful embed
* invisible Unicode (stega) in every string returned in draft mode, so a slug that looks identical
* is a different string to `===` and a different key in every index built here. Strip it where the
* records are built — `vercelStegaClean(value)` — or every lookup misses and every URL becomes
* `null`.
*/
function createCommerceRouteManifest(records, options = {}) {
	const productBase = normalizeBase(options.productBase ?? "/products");
	const categoryBase = normalizeBase(options.categoryBase ?? "/category");
	const variantPath = options.variantPath ?? defaultVariantPath;
	const ambiguous = options.ambiguous ?? "none";
	if (ambiguous !== "none" && ambiguous !== "first") throw new RangeError(`ambiguous must be "none" or "first"; got ${JSON.stringify(options.ambiguous)}.`);
	const normalized = [];
	const byPath = /* @__PURE__ */ new Map();
	const productSegments = /* @__PURE__ */ new Map();
	const categorySegments = /* @__PURE__ */ new Map();
	const productEntries = /* @__PURE__ */ new Map();
	const categoryEntries = /* @__PURE__ */ new Map();
	/** Both a category's ID and its catalog slug address the same group. */
	const categoryKeys = indexCategoryRouteAliases(records);
	for (const record of records) {
		assertRouteRecordIdentifiers(record);
		const key = normalizeRoutePath(record.path);
		const path = encodeRoutePath(key);
		const existing = byPath.get(key);
		if (existing) throw new RangeError(`Two route records claim ${JSON.stringify(path)}: ${existing.kind} and ${record.kind}. A path can only mean one thing.`);
		if (record.kind === "product") {
			const segment = routeSegment(key, productBase, "product");
			const value = Object.freeze({
				...record,
				path
			});
			byPath.set(key, value);
			productSegments.set(segment, value);
			normalized.push(value);
			const group = productEntries.get(record.productId);
			if (group) group.push({
				record: value,
				segment
			});
			else productEntries.set(record.productId, [{
				record: value,
				segment
			}]);
			continue;
		}
		const segment = routeSegment(key, categoryBase, "category");
		const value = Object.freeze({
			...record,
			path
		});
		const groupKey = categoryKeys.keyFor(record);
		byPath.set(key, value);
		categorySegments.set(segment, value);
		normalized.push(value);
		const group = categoryEntries.get(groupKey);
		if (group) group.push({
			record: value,
			segment
		});
		else categoryEntries.set(groupKey, [{
			record: value,
			segment
		}]);
	}
	const conflicts = [];
	/** Entities the ranking settled on its own — the rest fell through to a lexical guess. */
	const productUndecided = /* @__PURE__ */ new Set();
	const categoryUndecided = /* @__PURE__ */ new Set();
	const rank = (entries, kind, undecided, displayId = (key) => key) => {
		const groups = /* @__PURE__ */ new Map();
		for (const [id, group] of entries) {
			const { ordered, declared } = selectPrimary(group);
			groups.set(id, ordered);
			if (declared) continue;
			undecided.add(id);
			conflicts.push({
				kind,
				id: displayId(id, group),
				reason: "no-primary",
				paths: ordered.map((record) => record.path)
			});
		}
		return groups;
	};
	const productGroups = rank(productEntries, "product", productUndecided);
	const categoryGroups = rank(categoryEntries, "category", categoryUndecided, (_key, group) => group.find(({ record }) => record.categoryId !== void 0)?.record.categoryId ?? group.find(({ record }) => record.categorySlug !== void 0).record.categorySlug);
	/**
	* An entity's routes in link order, and whether that order was decided or guessed.
	*
	* The caller's catalog slug is consulted only for groups construction left undecided: a record
	* carrying `productSlug` has already been ranked, and a `primary: true` is a deliberate override
	* that a caller must not be able to move. `resolved: false` means the lead is lexical — which
	* enumeration is free to use and a link is not, unless the policy says otherwise.
	*/
	const orderBy = (group, decided, segments, slug, owns) => {
		if (decided || !group.length) return {
			routes: group,
			resolved: true
		};
		const named = slug ? segments.get(slug) : void 0;
		if (named && owns(named)) return {
			routes: [named, ...group.filter((record) => record !== named)],
			resolved: true
		};
		return {
			routes: group,
			resolved: false
		};
	};
	const productRef = (ref) => {
		if (typeof ref === "string") return { productId: ref };
		if ("productId" in ref) return ref;
		if ("product_id" in ref) return {
			productId: ref.product_id,
			productSlug: ref.product_slug,
			variantSlug: ref.variant_slug
		};
		if ("product_type" in ref) return {
			productId: ref.id,
			productSlug: ref.slug
		};
		return null;
	};
	const productOrder = (ref) => {
		const input = productRef(ref);
		if (!input) return {
			routes: [],
			resolved: true
		};
		const productId = input.productId;
		const group = productGroups.get(productId) ?? [];
		return orderBy(group, !productUndecided.has(productId), productSegments, input.productSlug, (record) => record.productId === productId);
	};
	const categoryOrder = (ref) => {
		const keys = categoryKeys.keysFor(ref);
		if (keys.length === 1) {
			const key = keys[0];
			const group = categoryGroups.get(key);
			if (group?.length) {
				const slug = typeof ref === "string" ? ref : ref.slug;
				return orderBy(group, !categoryUndecided.has(key), categorySegments, slug, (record) => categoryKeys.keyFor(record) === key);
			}
		}
		if (keys.length > 1) {
			const selected = selectPrimary(keys.flatMap((key) => categoryEntries.get(key) ?? []));
			const slug = typeof ref === "string" ? ref : ref.slug;
			return orderBy(selected.ordered, selected.declared, categorySegments, slug, (record) => keys.includes(categoryKeys.keyFor(record)));
		}
		return {
			routes: [],
			resolved: true
		};
	};
	/** A link needs one destination; an unresolved group has none it can honestly name. */
	const link = ({ routes, resolved }) => routes.length && (resolved || ambiguous === "first") ? routes[0] : null;
	const bySegment = (index, kind, pathOrSegment) => {
		if (!pathOrSegment.trim()) return null;
		if (pathOrSegment.startsWith("/")) {
			const direct = byPath.get(pathOrSegment);
			if (direct?.kind === kind) return direct;
		} else {
			const direct = index.get(pathOrSegment);
			if (direct) return direct;
		}
		try {
			const path = normalizeRoutePath(pathOrSegment);
			if (pathOrSegment.startsWith("/")) {
				const record = byPath.get(path);
				return record?.kind === kind ? record : null;
			}
			return index.get(path.slice(1)) ?? null;
		} catch {
			return null;
		}
	};
	return {
		productBase,
		categoryBase,
		productPath(ref, pathOptions) {
			const primary = link(productOrder(ref));
			if (!primary) return null;
			const variantSlug = pathOptions && "variantSlug" in pathOptions ? pathOptions.variantSlug : productRef(ref)?.variantSlug;
			return variantSlug ? variantPath(primary.path, variantSlug) : primary.path;
		},
		categoryPath(ref) {
			return link(categoryOrder(ref))?.path ?? null;
		},
		productRoutes(ref) {
			return [...productOrder(ref).routes];
		},
		categoryRoutes(ref) {
			return [...categoryOrder(ref).routes];
		},
		list(filter) {
			return filter?.kind ? normalized.filter((record) => record.kind === filter.kind) : [...normalized];
		},
		resolve(path) {
			if (!path.startsWith("/")) throw new RangeError(`resolve() takes a full path; got ${JSON.stringify(path)}. A bare segment is ambiguous — the same slug can be both a product and a category page — so use resolveProduct() or resolveCategory() when the kind is known.`);
			const direct = byPath.get(path);
			if (direct) return direct;
			try {
				return byPath.get(normalizeRoutePath(path)) ?? null;
			} catch {
				return null;
			}
		},
		resolveProduct(pathOrSegment) {
			return bySegment(productSegments, "product", pathOrSegment);
		},
		resolveCategory(pathOrSegment) {
			return bySegment(categorySegments, "category", pathOrSegment);
		},
		conflicts() {
			return conflicts.map((conflict) => ({
				...conflict,
				paths: [...conflict.paths]
			}));
		},
		toJSON() {
			return normalized.map((record) => ({ ...record }));
		}
	};
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/index.mjs
function createCommerceSeo(rawConfig) {
	const origin = normalizeSiteOrigin(rawConfig.site.url);
	const indexable = rawConfig.indexable ?? isProductionDeployment(rawConfig.deployment);
	const searchPath = resolveSearchPath(rawConfig.routes?.search);
	const productBase = normalizeBase(rawConfig.routes?.productBase ?? "/products");
	const categoryBase = normalizeBase(rawConfig.routes?.categoryBase ?? "/category");
	/**
	* The normalized configuration, and the only one anything downstream sees.
	*
	* Keeping the normalized values in closure variables was not enough: JSON-LD, `llms.txt`,
	* sitemaps, the request handler and static generation all read `seo.config.site.url` and
	* `seo.config.routes` directly, so `site.url: " https://shop.example/ "` produced a correct
	* product canonical beside an `Organization.url` of `" https://shop.example/ "` and a `WebSite`
	* `@id` of `" https://shop.example/ #website"`. Normalization has to be a property of the config
	* every surface reads, not of one code path.
	*/
	const config = {
		...rawConfig,
		site: {
			...rawConfig.site,
			url: origin
		},
		routes: {
			...rawConfig.routes,
			productBase,
			categoryBase,
			search: searchPath
		}
	};
	function searchUrl(query) {
		if (!searchPath) return null;
		return absoluteUrl(origin, `${searchPath}${searchPath.includes("?") ? "&" : "?"}q=${encodeURIComponent(query)}`);
	}
	/**
	* A hint is honoured without a custom resolver only when `routes.list` declares the route space.
	*
	* Elsewhere a hint stays advisory on purpose: whether a second route for one entity is a distinct
	* page or an alias that should canonicalise to the primary is a decision only the storefront can
	* make, and guessing is wrong half the time. `routes.list` *is* that decision stated — the
	* storefront has enumerated its pages — so re-deriving `/products/<catalog-slug>` while rendering
	* a page it declared would contradict the declaration, and in static generation would collapse
	* every route for an entity onto one file.
	*/
	const declaresRoutes = () => Boolean(config.routes?.list);
	async function productPath$1(input, hint) {
		if (config.routes?.product) return config.routes.product(input, hint);
		if (hint && declaresRoutes()) return input.variantSlug ? `${hint.path}?variant=${encodeURIComponent(input.variantSlug)}` : hint.path;
		if (!input.productSlug) return null;
		return productPath(productBase, input.productSlug, input.variantSlug);
	}
	async function resolveProductUrl(input, hint) {
		const resolved = await productPath$1(input, hint);
		return resolved ? absoluteUrl(origin, resolved) : null;
	}
	async function productUrl(product, hint) {
		return resolveProductUrl({
			productId: product.id,
			productSlug: product.slug
		}, hint);
	}
	async function itemUrl(item, hint) {
		return resolveProductUrl({
			productId: item.product_id,
			productSlug: item.product_slug,
			variantId: item.variant_id,
			variantSlug: item.variant_slug
		}, hint);
	}
	async function categoryUrl(category, hint) {
		const resolved = config.routes?.category ? await config.routes.category(category, hint) : hint && declaresRoutes() ? hint.path : categoryPath(categoryBase, category.slug);
		return resolved ? absoluteUrl(origin, resolved) : null;
	}
	/** Absolute, de-duplicated, primary first. `null` results are dropped, as they are everywhere. */
	function absoluteUrls(paths) {
		const seen = /* @__PURE__ */ new Set();
		for (const path of paths) if (path) seen.add(absoluteUrl(origin, path));
		return [...seen];
	}
	/**
	* Every public URL for a product, for discovery surfaces.
	*
	* `productUrl` returns the one URL to link to, which is what an href, a category row and an agent
	* result each need. Sitemaps, `/sitemap.md` and static generation need the other answer: where a
	* CMS maps several landing pages onto one catalog product, listing only the primary omits pages
	* that were built to rank.
	*
	* Falls back to `[productUrl(...)]` when `routes.productRoutes` is not configured, so a storefront
	* with one page per product sees no change.
	*/
	async function productUrls(input) {
		if (!config.routes?.productRoutes) return absoluteUrls([await productPath$1(input)]);
		return absoluteUrls(await config.routes.productRoutes(input));
	}
	/** Every public URL for a category. See {@link productUrls}. */
	async function categoryUrls(category) {
		if (!config.routes?.categoryRoutes) return absoluteUrls([await categoryUrl(category)]);
		return absoluteUrls(await config.routes.categoryRoutes(category));
	}
	/**
	* The one category page whose Markdown representation `/llms.txt` is allowed to advertise.
	*
	* `categoryPath` is the ambiguity gate, not `categoryRoutes`: a category whose primary nothing
	* decided still enumerates for discovery, but `/llms.txt` is a link, and linking it would turn
	* lexical order into an editorial choice. Past that gate the first *renderable* route wins, since
	* the primary page may deliberately have no mirror.
	*/
	function categoryMarkdownRouteFromManifest(category, manifest) {
		const ref = {
			id: category.id,
			slug: category.slug
		};
		if (!manifest.categoryPath(ref)) return null;
		return manifest.categoryRoutes(ref).find((record) => record.markdown !== false)?.path ?? null;
	}
	/**
	* The resolver `/llms.txt` names one Markdown document per category with.
	*
	* Built once per document rather than once per category, because a raw `routes.list` array is
	* re-indexed on every read — per category, that is one full index pass per line of the file.
	* An adapter that supplies `categoryMarkdownRoute` is called per category as-is: it owns its own
	* caching and freshness, and `createCmsRoutes` already answers from a TTL-cached manifest.
	*/
	async function categoryMarkdownResolver() {
		const declared = config.routes?.categoryMarkdownRoute;
		if (declared) return async (category) => {
			const resolved = await declared(category);
			return resolved ? absoluteUrl(origin, resolved) : null;
		};
		const manifest = await routeManifest();
		if (!manifest) return categoryUrl;
		return (category) => {
			const path = categoryMarkdownRouteFromManifest(category, manifest);
			return path ? absoluteUrl(origin, path) : null;
		};
	}
	/**
	* The whole public route space as absolute URLs, or `null` when `routes.list` is not configured.
	*
	* `null` is the signal to fall back to walking the catalog, and is deliberately distinct from an
	* empty array — a storefront that legitimately has no routes must publish an empty sitemap, not
	* silently revert to enumerating the catalog behind its back.
	*
	* Records go through {@link createCommerceRouteManifest} rather than being normalized here, so
	* discovery and resolution apply exactly one set of rules. A weaker parallel pass was worse than
	* no pass: it deduplicated two records claiming one path instead of rejecting them, and published
	* a product page sitting outside `productBase` — a URL the request matcher and the framework
	* rewrites would then 404. Sitemaps are the surface where being wrong is hardest to notice, so
	* bad input fails here rather than being cleaned up into something plausible.
	*/
	async function routeSpace() {
		const manifest = await routeManifest();
		return manifest ? routeSpaceEntries(manifest, origin) : null;
	}
	/**
	* The declared route manifest, or `null` when nothing declares one.
	*
	* Public because static generation needs the manifest itself, not only its entries: it asks the
	* manifest which route leads and which routes render, and re-deriving either from the raw records
	* would give a build a different answer than a request. Reach for {@link routeSpace} where the
	* absolute URLs are all that is wanted.
	*
	* An adapter that returns a manifest hands back the one it already built and cached, and it is
	* used as-is. That is not only cheaper — re-indexing 100,000 records costs ~170ms, and this runs
	* on every `.md` request — it is more correct: `CommerceSeoRoutes.list` cannot carry `ambiguous`
	* or `variantPath`, so a rebuild here would resolve links under different rules than the adapter's
	* own resolvers, for the same records.
	*
	* Records are re-indexed per call, deliberately. Caching them would mean owning a freshness policy
	* — how long a CMS read stays valid — and that belongs to the adapter that performed the read;
	* `createCmsRoutes` has a TTL for exactly this.
	*/
	async function routeManifest() {
		if (!config.routes?.list) return null;
		return asCommerceRouteManifest(await config.routes.list(), {
			productBase,
			categoryBase
		});
	}
	/**
	* Whether a public product route still has a Markdown mirror, per the declared route space.
	*
	* **This loads the route space.** It suits a long-lived server, a build, or a warm isolate where
	* the adapter's manifest is already cached; on a cold serverless isolate with a large catalog it
	* fetches and indexes every route to return one boolean. For a page render, prefer supplying
	* `markdown` on the hint from the CMS record the render already fetched — see
	* {@link CommerceSeoRouteHint.markdown}.
	*
	* An absent record stays eligible for refresh fallbacks; only an explicit `false` withdraws it.
	*/
	async function productMarkdownAvailable(publicSlug) {
		return (await routeManifest())?.resolveProduct(publicSlug)?.markdown !== false;
	}
	/** Category counterpart to {@link productMarkdownAvailable}. */
	async function categoryMarkdownAvailable(publicSlug) {
		return (await routeManifest())?.resolveCategory(publicSlug)?.markdown !== false;
	}
	/**
	* The mirror URL for a page, or `undefined` when the caller said there is none.
	*
	* Read off the hint, never looked up. Resolving a context is the hot path — it runs on every page
	* render — and the route space is a whole-CMS read: consulting it here would make rendering one
	* hinted page load and index every route the storefront has, turn a route-source outage into a
	* broken page that was otherwise fully resolved, and repeat that work in each cold serverless
	* isolate. The hint is what the caller already knows about the route being rendered, and whether
	* this page has a mirror is exactly such a fact.
	*
	* The surfaces that *can* answer it do: the request handler checks availability before rendering
	* and 404s, and static generation never renders a route its records withdrew. A page rendering its
	* own head asks {@link productMarkdownAvailable} once and passes the answer down.
	*/
	function pageMarkdownUrl(url, hint) {
		return hint?.markdown === false ? void 0 : markdownUrl(url);
	}
	async function resolveProductRoute(publicSlug) {
		return config.routes?.resolveProductRoute ? config.routes.resolveProductRoute(publicSlug) : publicSlug;
	}
	async function resolveCategoryRoute(publicSlug) {
		return config.routes?.resolveCategoryRoute ? config.routes.resolveCategoryRoute(publicSlug) : publicSlug;
	}
	/**
	* Resolve every URL and override a product's rendered surfaces need, exactly once.
	*
	* This is the expensive step -- it fires `enrichProduct` and one `routes.product` call per
	* variant, either of which may be a network lookup. A page that needs more than one surface
	* should not call this directly: `seo.productPage()` resolves it once and hands back every
	* renderer bound to it.
	*/
	async function productContext(product, hint) {
		const override = await config.enrichProduct?.(product, hint) ?? {};
		const url = override.url ? absoluteUrl(origin, override.url) : await productUrl(product, hint);
		if (!url) throw new CommerceSeoRouteError("product", product.id);
		const canonicalUrl = override.canonicalUrl ? absoluteUrl(origin, override.canonicalUrl) : url;
		const variantUrls = override.variantUrls ? Object.fromEntries(Object.entries(override.variantUrls).map(([id, value]) => [id, value ? absoluteUrl(origin, value) : null])) : Object.fromEntries(await Promise.all(product.variants.map(async (variant) => [variant.id, await resolveProductUrl({
			productId: product.id,
			productSlug: product.slug,
			variantId: variant.id,
			variantSlug: variant.slug
		}, hint)])));
		const mirror = pageMarkdownUrl(url, hint);
		return {
			...override,
			brandName: override.brandName ?? config.site.brandName,
			url,
			canonicalUrl,
			...mirror ? { markdownUrl: mirror } : {},
			variantUrls
		};
	}
	async function categoryContext(category, hint) {
		const override = await config.enrichCategory?.(category, hint) ?? {};
		const resolved = override.url ? null : await categoryUrl(category, hint);
		const url = override.url ? absoluteUrl(origin, override.url) : resolved;
		if (!url) throw new CommerceSeoRouteError("category", category.id);
		const canonicalUrl = override.canonicalUrl ? absoluteUrl(origin, override.canonicalUrl) : url;
		const mirror = pageMarkdownUrl(url, hint);
		return {
			...override,
			url,
			canonicalUrl,
			...mirror ? { markdownUrl: mirror } : {}
		};
	}
	/**
	* The URL trio for a page whose subject is not a catalog record.
	*
	* `productContext`/`categoryContext` start from an entity, which a CMS-fronted storefront often
	* does not have: its category route resolves to a name and a page slug, never to a
	* `Category`. Rather than fabricating one to satisfy a signature, state the page directly.
	*
	* ```ts
	* const context = seo.pageContext({ path: `/category/${slug}`, title: name });
	* const schema = categoryJsonLd({ name, description }, context);
	* ```
	*
	* Synchronous, so it cannot consult the declared route space the way `productContext` and
	* `categoryContext` do. Pass `markdown: false` where the caller knows this page has no mirror —
	* the same claim a route record makes, stated by hand because there is no record to read.
	*/
	function pageContext(input) {
		const url = absoluteUrl(origin, input.path);
		return {
			url,
			canonicalUrl: input.canonicalPath ? absoluteUrl(origin, input.canonicalPath) : url,
			...input.markdown === false ? {} : { markdownUrl: markdownUrl(url) },
			...input.title === void 0 ? {} : { title: input.title },
			...input.description === void 0 ? {} : { description: input.description }
		};
	}
	const instance = {
		config,
		indexable,
		publicStorefront: () => getPublicStorefront(config.storefront),
		resolveProductUrl,
		productUrl,
		itemUrl,
		categoryUrl,
		productUrls,
		categoryUrls,
		routeSpace,
		routeManifest,
		productMarkdownAvailable,
		categoryMarkdownAvailable,
		resolveProductRoute,
		resolveCategoryRoute,
		productContext,
		categoryContext,
		pageContext,
		/** The storefront's search path, or `null` when `routes.search` declared there is none. */
		searchPath,
		/**
		* Every rendered surface for one product, sharing a single resolved context.
		*
		* This is the shape to reach for on a page. Calling `productHead()` and `productJsonLd()` back
		* to back resolves the context twice -- firing `enrichProduct` and one `routes.product` call
		* per variant twice -- and nothing warns you. Here it is structurally impossible:
		*
		* ```ts
		* const page = await seo.productPage(product, { path, slug });
		* page.head();      // title, meta, links, JSON-LD
		* page.jsonLd();    // Product / ProductGroup on its own
		* page.markdown();  // the .md mirror
		* page.context;     // for breadcrumbs, or anything the package does not emit
		* ```
		*/
		async productPage(product, hint) {
			const context = await productContext(product, hint);
			return {
				context,
				head: () => productHeadFromContext(instance, product, context),
				jsonLd: () => productJsonLd(product, context),
				markdown: () => productToMarkdown(product, context)
			};
		},
		/** Every rendered surface for one category, sharing a single resolved context. See {@link productPage}. */
		async categoryPage(category, hint) {
			const context = await categoryContext(category, hint);
			return {
				context,
				head: () => categoryHeadFromContext(instance, category, context),
				jsonLd: () => categoryJsonLd(category, context),
				markdown: (products) => categoryToMarkdown({
					category,
					products,
					context,
					productUrl: itemUrl
				})
			};
		},
		async productJsonLd(product, hint) {
			return productJsonLd(product, await productContext(product, hint));
		},
		/** Title, meta, links and JSON-LD for a product page, ready to render in `<head>`. */
		async productHead(product, hint) {
			return createProductHead(instance, product, hint);
		},
		/** Title, meta, links and JSON-LD for a category page. */
		async categoryHead(category, hint) {
			return createCategoryHead(instance, category, hint);
		},
		async productMarkdown(product, hint) {
			return productToMarkdown(product, await productContext(product, hint));
		},
		async categoryJsonLd(category, hint) {
			return categoryJsonLd(category, await categoryContext(category, hint));
		},
		async categoryMarkdown(category, products, hint) {
			return categoryToMarkdown({
				category,
				products,
				context: await categoryContext(category, hint),
				productUrl: itemUrl
			});
		},
		async llmsTxt(categories) {
			return llmsTxt(config.site, categories, await categoryMarkdownResolver(), searchPath);
		},
		async searchMarkdown(query, products) {
			const canonicalUrl = searchUrl(query);
			const [productUrls, baseProductUrls] = await Promise.all([Promise.all(products.map((item) => itemUrl(item))), Promise.all(products.map((item) => resolveProductUrl({
				productId: item.product_id,
				productSlug: item.product_slug
			})))]);
			return searchToMarkdown(query, products, productUrls, canonicalUrl ? {
				canonicalUrl,
				markdownUrl: markdownUrl(canonicalUrl),
				baseProductUrls
			} : { baseProductUrls });
		},
		organizationJsonLd: () => organizationJsonLd(config.site),
		websiteJsonLd: () => websiteJsonLd(config.site, searchPath && `${searchPath}${searchPath.includes("?") ? "&" : "?"}q={search_term_string}`),
		breadcrumbJsonLd
	};
	return instance;
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/config.mjs
/**
* Declare site identity and route shapes.
*
* Identity at runtime — it exists to give the values a typed, storefront-free home, and to make
* "which module may client code import?" answerable by looking at the import specifier.
*
* The result is also structurally accepted by `@commercengine/ai`, so one declaration configures
* both packages and a crawler and an agent cannot be told different URLs for the same product.
*
* Sharing has one condition the types cannot express: **the functions in `routes` run in the browser
* when `@commercengine/ai` uses them.** The values here are client-safe by construction; a
* `routes.product` that performs a CMS lookup is not. Where a storefront's URLs come from a CMS, the
* portable shape is a pure resolver over route data the browser already has. For a small catalog
* that can be a `CommerceRouteManifest`; for a large catalog it should be a storefront-owned point
* resolver or cache that loads only the products being shown. The package performs no route-data
* transport itself. Handing the two packages different `routes` also works, and gives up the
* guarantee this function exists to provide.
*/
function defineCommerceSeoConfig(definition) {
	return definition;
}
var { site, routes } = defineCommerceSeoConfig({
	site: {
		name: "LINEA",
		url: "https://linea-astro.demo.commercengine.com",
		brandName: "LINEA",
		description: "Timeless fine jewelry, crafted to be worn every day.",
		locale: "en_US"
	},
	routes: {
		productBase: "/product",
		categoryBase: "/category"
	}
});
// src/lib/seo.ts
/** Server-bound: holds a storefront client. Client code imports `./commerce-seo.config`. */
var seo = createCommerceSeo({
	storefront: serverStorefront,
	site,
	routes
});
export { selectPrimary as a, categoryToMarkdown as c, sitemapToMarkdown as d, normalizeRoutePath as i, llmsTxt as l, site as n, CommerceSeoRouteError as o, indexCategoryRouteAliases as r, routePrefix as s, seo as t, productToMarkdown as u };

import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { a as selectPrimary, c as categoryToMarkdown, d as sitemapToMarkdown, i as normalizeRoutePath, l as llmsTxt, o as CommerceSeoRouteError, r as indexCategoryRouteAliases, s as routePrefix, t as seo, u as productToMarkdown } from "./seo_BDxDI4Yv.mjs";
import { b as routeSpaceEntries, d as absoluteUrl, m as flattenCategories, v as markdownUrl } from "./head_D9lE_1J-.mjs";
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/robots.mjs
var DEFAULT_DISALLOW = [
	"/api/",
	"/cart",
	"/checkout",
	"/checkouts/",
	"/account",
	"/login",
	"/orders",
	"/profile",
	"/wishlist"
];
var DEFAULT_AI_CRAWLERS = [
	"ClaudeBot",
	"GPTBot",
	"CCBot",
	"Google-Extended",
	"PerplexityBot"
];
/**
* Faceted and search URLs derived from the storefront's own route configuration, so overriding
* `routes.categoryBase` moves the crawl rules with it instead of leaving them pointed at a path
* that no longer exists. The `*` and `$` wildcards are the robots.txt extensions Google and Bing
* both implement; a parameter name a storefront does not use simply matches nothing.
*
* The prefix comes from `routePrefix`, the same root-aware helper the path builders and matchers
* use. A root category base is `""` rather than `"/"`, because appending to `"/"` would emit
* `Disallow: //*?*sort=`, which matches no URL at all and would silently leave every faceted page
* crawlable. At the root the rule is necessarily broad -- it covers any URL carrying the parameter,
* not only category pages -- which is inherent to putting categories at the root, and overridable
* through `searchEngineDisallow`.
*/
function defaultSearchEngineDisallow(seo) {
	const categoryBase = routePrefix(seo.config.routes?.categoryBase ?? "/category");
	return [
		...seo.searchPath ? [seo.searchPath] : [],
		`${categoryBase}/*?*sort=`,
		`${categoryBase}/*?*filter`
	];
}
/**
* Build a framework-neutral robots policy from the storefront's site configuration.
*
* Indexability comes solely from `seo.indexable`, so the crawl policy cannot contradict the
* `noindex` directives on the documents themselves.
*
* A non-production deployment stays **crawlable**. `Disallow: /` would look safer but is actively
* counterproductive: a crawler that is not allowed to fetch the page never sees the `noindex` on
* it, and the URL can still be indexed without content when something links to it. Deindexing
* requires the crawler to fetch the page and read the directive, so the policy permits crawling and
* advertises no sitemap, while every response carries `noindex`.
*
* robots.txt cannot make a deployment private. Only authentication can.
*/
function createRobotsPolicy(seo, options = {}) {
	if (!seo.indexable) return { rules: [{
		userAgent: "*",
		allow: "/"
	}] };
	const disallow = options.disallow ?? DEFAULT_DISALLOW;
	const searchEngineDisallow = options.searchEngineDisallow ?? defaultSearchEngineDisallow(seo);
	const aiCrawlers = options.aiCrawlers ?? DEFAULT_AI_CRAWLERS;
	const qualify = (value) => absoluteUrl(seo.config.site.url, value);
	const sitemap = options.sitemap ?? "/sitemap.xml";
	return {
		rules: [...aiCrawlers.map((userAgent) => ({
			userAgent,
			allow: "/",
			disallow
		})), {
			userAgent: "*",
			allow: "/",
			disallow: [...disallow, ...searchEngineDisallow]
		}],
		sitemap: Array.isArray(sitemap) ? sitemap.map(qualify) : qualify(sitemap),
		...options.host ? { host: options.host } : {}
	};
}
function directives(field, value) {
	if (value === void 0) return [];
	return (Array.isArray(value) ? value : [value]).map((entry) => `${field}: ${entry}`);
}
/** Serialize a robots policy to robots.txt syntax. */
function robotsTxt(policy) {
	const groups = (Array.isArray(policy.rules) ? policy.rules : [policy.rules]).map((rule) => [
		...directives("User-agent", rule.userAgent),
		...directives("Allow", rule.allow),
		...directives("Disallow", rule.disallow),
		...rule.crawlDelay === void 0 ? [] : [`Crawl-delay: ${rule.crawlDelay}`]
	].join("\n"));
	const trailer = [...directives("Sitemap", policy.sitemap), ...directives("Host", policy.host)];
	return `${[...groups, ...trailer.length ? [trailer.join("\n")] : []].join("\n\n")}\n`;
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/sitemap.mjs
var SITEMAP_URL_LIMIT = 5e4;
/**
* Every URL in a sitemap must belong to the site the sitemap is published on, so a route resolver
* that returns a foreign absolute URL is rejected rather than published as an invalid sitemap.
*/
function assertSameSite(siteUrl, url, what) {
	if (new URL(url).origin !== new URL(siteUrl).origin) throw new RangeError(`${what} must be on the site origin ${new URL(siteUrl).origin}: ${url}`);
	return url;
}
function xmlEscape(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function isoDate(value) {
	if (value === void 0) return void 0;
	const date = value instanceof Date ? value : new Date(value);
	return Number.isNaN(date.getTime()) ? void 0 : date.toISOString();
}
function element(name, value) {
	return value === void 0 ? [] : [`    <${name}>${xmlEscape(value)}</${name}>`];
}
/** Serialize sitemap entries to a sitemaps.org `urlset` document. */
function sitemapXml(entries) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map((entry) => [
		"  <url>",
		...element("loc", entry.url),
		...element("lastmod", isoDate(entry.lastModified)),
		...element("changefreq", entry.changeFrequency),
		...element("priority", entry.priority === void 0 ? void 0 : String(entry.priority)),
		"  </url>"
	].join("\n")).join("\n")}\n</urlset>\n`;
}
/** Serialize a `sitemapindex` document pointing at each shard. */
function sitemapIndexXml(sitemaps) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemaps.map((sitemap) => [
		"  <sitemap>",
		...element("loc", sitemap.url),
		...element("lastmod", isoDate(sitemap.lastModified)),
		"  </sitemap>"
	].join("\n")).join("\n")}\n</sitemapindex>\n`;
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/server.mjs
var STATUS_CODES = {
	ok: 200,
	"bad-request": 400,
	"not-found": 404,
	error: 500,
	unavailable: 503
};
function markdownResponse(body, canonicalUrl, status = "ok") {
	const headers = new Headers({
		"Content-Type": "text/markdown; charset=utf-8",
		"Cache-Control": status === "error" || status === "unavailable" || status === "bad-request" ? "no-cache, no-store, must-revalidate" : status === "not-found" ? "max-age=0, s-maxage=300, stale-while-revalidate=3600" : "max-age=0, s-maxage=86400, stale-while-revalidate=604800",
		Vary: "Accept"
	});
	if (canonicalUrl) headers.set("Link", `<${canonicalUrl}>; rel="canonical"`);
	return new Response(body, {
		status: STATUS_CODES[status],
		headers
	});
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/static.mjs
/** Apply primary selection, then align the link with the resolver that owns ambiguity policy. */
function rankDeclaredCategoryRoutes(routes, categorySlug, preferredUrl) {
	const urls = new Map(routes.map(({ url, record }) => [record, url]));
	const entries = routes.map(({ record }) => ({
		record,
		segment: normalizeRoutePath(record.path).split("/").at(-1)
	}));
	const selected = selectPrimary(entries);
	const catalogRoute = selected.declared ? void 0 : entries.find(({ segment }) => segment === categorySlug)?.record;
	const renderable = (catalogRoute ? [catalogRoute, ...selected.ordered.filter((record) => record !== catalogRoute)] : selected.ordered).filter((record) => record.markdown !== false).map((record) => urls.get(record));
	const preferredIndex = preferredUrl === null ? -1 : renderable.indexOf(preferredUrl);
	if (preferredIndex > 0) renderable.unshift(renderable.splice(preferredIndex, 1)[0]);
	return {
		urls: renderable,
		linkResolved: preferredIndex >= 0
	};
}
function claimProductDocument(owners, pathname, owner) {
	const existing = owners.get(pathname);
	if (!existing) {
		owners.set(pathname, owner);
		return true;
	}
	if (existing.kind === owner.kind && existing.canonicalUrl === owner.canonicalUrl && (existing.kind !== "variant" || owner.kind === "variant" && existing.variantId === owner.variantId)) return false;
	throw new Error(`Multiple static SEO documents resolve to ${pathname}: ${existing.kind} ${JSON.stringify(existing.canonicalUrl)} and ${owner.kind} ${JSON.stringify(owner.canonicalUrl)}. Give each page or variant a distinct public path.`);
}
var DISCOVERY_CACHE = "max-age=0, s-maxage=86400, stale-while-revalidate=604800";
/** The directive a non-indexable deployment must apply to every response. */
var NOINDEX_HEADERS = Object.freeze({ "X-Robots-Tag": "noindex, nofollow" });
/**
* Serialize header rules in the `_headers` format shared by Netlify and Cloudflare Pages.
* A single `/*` rule keeps the file bounded regardless of catalog size.
*/
function headersFile(rules) {
	return Object.entries(rules).map(([source, headers]) => [source, ...Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`)].join("\n")).join("\n\n").concat("\n");
}
function positiveInteger(value, fallback) {
	return value !== void 0 && Number.isSafeInteger(value) && value > 0 ? value : fallback;
}
/** Header names are normalized through `Headers` so every asset spells them the same way. */
function textAsset(pathname, body, contentType) {
	return {
		pathname,
		body,
		status: 200,
		headers: Object.fromEntries(new Headers({
			"Content-Type": contentType,
			"Cache-Control": DISCOVERY_CACHE
		}))
	};
}
function xmlAsset(pathname, body) {
	return textAsset(pathname, body, "application/xml; charset=utf-8");
}
function pathnameFor(siteUrl, publicUrl) {
	const site = new URL(siteUrl);
	const target = new URL(publicUrl);
	if (target.origin !== site.origin) throw new Error(`Cannot emit a static SEO asset outside the site origin: ${publicUrl}`);
	if (target.search || target.hash) throw new Error(`Static SEO asset routes cannot contain a query or fragment: ${publicUrl}`);
	return target.pathname;
}
/** Whether a variant Markdown URL can be published as its own file alongside the product document. */
function mirrorPathname(siteUrl, productMarkdownUrl, variantMarkdownUrl) {
	const target = new URL(variantMarkdownUrl);
	if (target.origin !== new URL(siteUrl).origin) return null;
	if (target.search || target.hash) return null;
	return target.pathname === new URL(productMarkdownUrl).pathname ? null : target.pathname;
}
async function assetFromResponse(pathname, response) {
	if (!response.ok) throw new Error(`Failed to generate ${pathname}: HTTP ${response.status}`);
	return {
		pathname,
		body: await response.text(),
		status: response.status,
		headers: Object.fromEntries(response.headers)
	};
}
/**
* The route being rendered, reconstructed from a URL this package just resolved.
*
* Static generation enumerates a product's routes and renders each one, so unlike an XML sitemap
* pass it always knows which page it is writing — and has to say so, or `enrichProduct` would
* answer "what does this product look like?" six times instead of "which of its pages is this?"
* and every document would carry the same canonical.
*/
function hintForUrl(url) {
	const { pathname } = new URL(url);
	return {
		path: pathname,
		slug: decodeURIComponent(pathname.slice(pathname.lastIndexOf("/") + 1)),
		url
	};
}
/**
* One render pass per route — or a single unhinted pass when there are none.
*
* `routes.*` returning nothing does not mean the entity has no page: `enrichProduct` and
* `enrichCategory` can supply a URL the resolver declined to, and the render context is the last
* word on where a file lands. Skipping straight to "omitted" would silently stop emitting those
* files, so the no-route case still asks once, exactly as it did before enumeration existed.
*/
function routeHints(urls) {
	return urls.length ? urls.map(hintForUrl) : [void 0];
}
/**
* Render one *route* of a product: its Markdown document, its sitemap entries, and any variant
* mirrors it publishes.
*
* `owners` is shared across a product's routes so a variant URL that two routes agree on is
* written once rather than colliding at the end of the build.
*/
async function routeEmission(seo, product, context, includeVariantMirrors, includeDiscovery, owners) {
	const siteUrl = seo.config.site.url;
	if (!context.markdownUrl) return {
		assets: [],
		entries: [],
		urls: includeDiscovery ? [{
			url: assertSameSite(siteUrl, context.canonicalUrl, "Sitemap URL"),
			changeFrequency: "daily",
			priority: .8
		}] : []
	};
	const mirrors = /* @__PURE__ */ new Map();
	if (includeVariantMirrors) for (const variant of product.variants) {
		const variantUrl = context.variantUrls?.[variant.id];
		if (!variantUrl) continue;
		const mirror = markdownUrl(variantUrl);
		const pathname = mirrorPathname(siteUrl, context.markdownUrl, mirror);
		if (!pathname) continue;
		const existing = mirrors.get(pathname);
		if (existing && (existing.variant.id !== variant.id || existing.url !== variantUrl)) throw new Error(`Multiple variants of product ${JSON.stringify(product.id)} resolve to static SEO document ${pathname}: ${JSON.stringify(existing.variant.id)} and ${JSON.stringify(variant.id)}. Give each variant a distinct public path.`);
		if (!existing) mirrors.set(pathname, {
			variant,
			url: variantUrl,
			markdownUrl: mirror
		});
	}
	const renderContext = {
		...context,
		variantMarkdownUrls: Object.fromEntries([...mirrors.values()].map((mirror) => [mirror.variant.id, mirror.markdownUrl]))
	};
	const documentPath = pathnameFor(siteUrl, context.markdownUrl);
	if (!claimProductDocument(owners, documentPath, {
		kind: "product",
		canonicalUrl: context.canonicalUrl
	})) return {
		assets: [],
		entries: [],
		urls: []
	};
	const assets = [await assetFromResponse(documentPath, markdownResponse(productToMarkdown(product, renderContext), context.canonicalUrl))];
	const entries = includeDiscovery ? [{
		title: context.title ?? product.name,
		url: context.markdownUrl,
		type: "product"
	}] : [];
	const urls = includeDiscovery ? [{
		url: assertSameSite(siteUrl, context.canonicalUrl, "Sitemap URL"),
		changeFrequency: "daily",
		priority: .8
	}] : [];
	for (const [pathname, mirror] of mirrors) {
		if (!claimProductDocument(owners, pathname, {
			kind: "variant",
			variantId: mirror.variant.id,
			canonicalUrl: mirror.url
		})) continue;
		const mirrorContext = {
			...renderContext,
			url: mirror.url,
			canonicalUrl: mirror.url,
			markdownUrl: mirror.markdownUrl,
			title: mirror.variant.name || context.title
		};
		assets.push(await assetFromResponse(pathname, markdownResponse(productToMarkdown(product, mirrorContext), mirror.url)));
		if (includeDiscovery) {
			entries.push({
				title: mirror.variant.name || product.name,
				url: mirror.markdownUrl,
				type: "product"
			});
			urls.push({
				url: assertSameSite(siteUrl, mirror.url, "Sitemap URL"),
				changeFrequency: "daily",
				priority: .8
			});
		}
	}
	return {
		assets,
		entries,
		urls
	};
}
/**
* Render every public route a product has, or `null` when it has none.
*
* Enumeration and rendering are one step on purpose. Listing six routes in the sitemap while
* emitting one Markdown file would publish five mirrors that 404 — strictly worse than listing one
* route and emitting one file. So each route resolves its own context, with its own hint, and gets
* its own document, canonical and `enrichProduct` result.
*
* `null` from a route resolver still means "intentionally omitted" and skips that route rather than
* failing the surrounding build.
*/
async function productEmission(seo, product, includeVariantMirrors, includeDiscovery, declaredUrls) {
	const hints = routeHints(declaredUrls ?? await seo.productUrls({
		productId: product.id,
		productSlug: product.slug
	}));
	const owners = /* @__PURE__ */ new Map();
	const combined = {
		assets: [],
		entries: [],
		urls: []
	};
	for (const hint of hints) {
		let context;
		try {
			context = await seo.productContext(product, hint);
		} catch (error) {
			if (error instanceof CommerceSeoRouteError) continue;
			throw error;
		}
		const emission = await routeEmission(seo, product, context, includeVariantMirrors, includeDiscovery, owners);
		combined.assets.push(...emission.assets);
		combined.entries.push(...emission.entries);
		combined.urls.push(...emission.urls);
	}
	return combined.assets.length || combined.urls.length ? combined : null;
}
/**
* Generate explicit Markdown/text assets for static Astro and SvelteKit deployments.
*
* Every filename comes from the entity's final render context, so `enrichProduct`/`enrichCategory`
* URL overrides decide where files land. `/llms.txt` and `/sitemap.md` are then built from the
* assets that were actually emitted, which is what keeps discovery from describing files that do
* not exist on disk.
*/
async function* iterateCommerceSeoStaticAssets(seo, options = {}) {
	const includeProducts = options.includeProducts ?? true;
	const includeCategories = options.includeCategories ?? true;
	const includeDiscovery = options.includeDiscovery ?? true;
	const includeVariantMirrors = options.includeVariantMirrors ?? false;
	const concurrency = positiveInteger(options.concurrency, 8);
	const catalog = seo.publicStorefront().catalog;
	const origin = seo.config.site.url.replace(/\/+$/, "");
	const seen = /* @__PURE__ */ new Set();
	const prepare = (asset) => {
		if (seen.has(asset.pathname)) throw new Error(`Multiple static SEO assets resolve to ${asset.pathname}`);
		seen.add(asset.pathname);
		if (!seo.indexable) asset.headers["x-robots-tag"] = "noindex, nofollow";
		return asset;
	};
	const sitemapEntries = [{
		title: seo.config.site.name,
		url: origin,
		type: "root"
	}];
	const sitemapUrls = [{
		url: origin,
		changeFrequency: "daily",
		priority: 1
	}];
	const emittedCategories = [];
	const categoryMarkdownUrls = /* @__PURE__ */ new Map();
	const declaredManifest = await seo.routeManifest();
	const declared = declaredManifest ? routeSpaceEntries(declaredManifest, origin) : null;
	const declaredProducts = /* @__PURE__ */ new Map();
	const declaredCategories = /* @__PURE__ */ new Map();
	const declaredRecords = /* @__PURE__ */ new Map();
	const declaredCategoryKeys = indexCategoryRouteAliases(declared?.map(({ record }) => record) ?? []);
	if (declared) for (const { url, record } of declared) {
		if (includeDiscovery) declaredRecords.set(url, record);
		if (record.markdown === false) {
			if (!(record.kind === "product" ? includeProducts : includeCategories)) continue;
			if (includeDiscovery) sitemapUrls.push({
				url: assertSameSite(seo.config.site.url, url, "Sitemap URL"),
				changeFrequency: "daily",
				priority: record.kind === "product" ? .8 : .7,
				lastModified: record.lastModified
			});
			if (record.kind === "product") continue;
		}
		if (record.kind === "product") {
			const routes = declaredProducts.get(record.productId);
			if (routes) routes.push(url);
			else declaredProducts.set(record.productId, [url]);
		} else {
			const key = declaredCategoryKeys.keyFor(record);
			const routes = declaredCategories.get(key);
			const route = {
				url,
				record
			};
			if (routes) routes.push(route);
			else declaredCategories.set(key, [route]);
		}
	}
	const hasDeclaredCategoryMirrors = [...declaredCategories.values()].some((routes) => routes.some(({ record }) => record.markdown !== false));
	if (includeCategories && (!declared || hasDeclaredCategoryMirrors)) {
		const result = await catalog.listCategories({ nested_level: 4 });
		if (result.error) throw new Error(`Failed to list categories for static SEO assets: HTTP ${result.response.status}`);
		for (const category of flattenCategories(result.data.categories)) {
			const categoryRouteRecords = declaredCategoryKeys.keysFor({
				id: category.id,
				slug: category.slug
			}).flatMap((key) => declaredCategories.get(key) ?? []);
			let preferredCategoryUrl = null;
			if (declaredManifest) {
				if (seo.config.routes?.categoryMarkdownRoute) {
					const resolved = await seo.config.routes.categoryMarkdownRoute(category);
					preferredCategoryUrl = resolved ? absoluteUrl(origin, resolved) : null;
				} else {
					const ref = {
						id: category.id,
						slug: category.slug
					};
					const preferred = declaredManifest.categoryPath(ref) ? declaredManifest.categoryRoutes(ref).find((record) => record.markdown !== false) : void 0;
					preferredCategoryUrl = preferred ? absoluteUrl(origin, preferred.path) : null;
				}
			}
			const rankedCategory = declared && categoryRouteRecords.length ? rankDeclaredCategoryRoutes(categoryRouteRecords, category.slug, preferredCategoryUrl) : null;
			const categoryUrls = declared ? rankedCategory?.urls ?? [] : await seo.categoryUrls(category);
			const categoryLinkResolved = rankedCategory?.linkResolved ?? true;
			if (declared && categoryUrls.length === 0) continue;
			const categoryHints = routeHints(categoryUrls);
			const emittedCategoryPaths = /* @__PURE__ */ new Map();
			const products = await catalog.listSkus({
				category_slug: [category.slug],
				page: 1,
				limit: Math.min(positiveInteger(options.categoryProductLimit, 100), 100)
			});
			if (products.error) throw new Error(`Failed to list products for category ${category.id}: HTTP ${products.response.status}`);
			const skus = products.data.skus.filter((item) => item.product_type !== "bundle");
			for (const hint of categoryHints) {
				let context;
				try {
					context = await seo.categoryContext(category, hint);
				} catch (error) {
					if (error instanceof CommerceSeoRouteError) continue;
					throw error;
				}
				if (context.markdownUrl) {
					const documentPath = pathnameFor(seo.config.site.url, context.markdownUrl);
					const existingCanonical = emittedCategoryPaths.get(documentPath);
					if (existingCanonical !== void 0) {
						if (existingCanonical === context.canonicalUrl) continue;
						throw new Error(`Several routes for category ${JSON.stringify(category.id)} resolve to static SEO document ${documentPath} with different canonicals: ${JSON.stringify(existingCanonical)} and ${JSON.stringify(context.canonicalUrl)}.`);
					}
					emittedCategoryPaths.set(documentPath, context.canonicalUrl);
					const sitemapUrl = includeDiscovery ? assertSameSite(seo.config.site.url, context.canonicalUrl, "Sitemap URL") : null;
					yield prepare(await assetFromResponse(documentPath, markdownResponse(await categoryToMarkdown({
						category,
						products: skus,
						context,
						productUrl: seo.itemUrl
					}), context.canonicalUrl)));
					if (includeDiscovery && categoryLinkResolved && !categoryMarkdownUrls.has(category.id)) {
						emittedCategories.push(category);
						categoryMarkdownUrls.set(category.id, context.markdownUrl);
					}
					if (includeDiscovery) {
						sitemapEntries.push({
							title: context.title ?? category.name,
							url: context.markdownUrl,
							type: "category"
						});
						sitemapUrls.push({
							url: sitemapUrl,
							changeFrequency: "daily",
							priority: .7,
							lastModified: declaredRecords.get(context.canonicalUrl)?.lastModified
						});
					}
				} else if (includeDiscovery) sitemapUrls.push({
					url: assertSameSite(seo.config.site.url, context.canonicalUrl, "Sitemap URL"),
					changeFrequency: "daily",
					priority: .7,
					lastModified: declaredRecords.get(context.canonicalUrl)?.lastModified
				});
			}
		}
	}
	if (includeProducts) {
		const cap = options.productLimit === void 0 ? Number.POSITIVE_INFINITY : positiveInteger(options.productLimit, 1);
		let ids;
		if (declared) ids = [...declaredProducts.keys()].slice(0, cap);
		else {
			ids = [];
			let page = 1;
			while (ids.length < cap) {
				const result = await catalog.listProducts({
					page,
					limit: 100
				});
				if (result.error) throw new Error(`Failed to list products for static SEO assets: HTTP ${result.response.status}`);
				ids.push(...result.data.products.map((summary) => summary.id));
				if (result.data.pagination.next_page == null || result.data.products.length === 0) break;
				page = result.data.pagination.next_page;
			}
			ids = ids.slice(0, cap);
		}
		for (let start = 0; start < ids.length; start += concurrency) {
			const emissions = await Promise.all(ids.slice(start, start + concurrency).map(async (id) => {
				const result = await catalog.getProductDetail({ product_id: id });
				if (result.error || !result.data?.product) {
					if (declared) return null;
					throw new Error(`Failed to load product ${id} for static SEO assets: HTTP ${result.response.status}`);
				}
				return productEmission(seo, result.data.product, includeVariantMirrors, includeDiscovery, declared ? declaredProducts.get(id) : void 0);
			}));
			for (const emission of emissions) {
				if (!emission) continue;
				for (const asset of emission.assets) yield prepare(asset);
				if (includeDiscovery) {
					sitemapEntries.push(...emission.entries);
					sitemapUrls.push(...emission.urls.map((entry) => ({
						...entry,
						lastModified: declaredRecords.get(entry.url)?.lastModified ?? entry.lastModified
					})));
				}
			}
		}
	}
	if (includeDiscovery) {
		yield prepare(textAsset("/llms.txt", await llmsTxt(seo.config.site, emittedCategories, (category) => categoryMarkdownUrls.get(category.id) ?? null, seo.searchPath), "text/plain; charset=utf-8"));
		yield prepare(await assetFromResponse("/sitemap.md", markdownResponse(sitemapToMarkdown(seo.config.site, sitemapEntries), `${origin}/sitemap.md`)));
		if (options.includeSitemapXml ?? true) {
			const maxUrls = Math.min(positiveInteger(options.maxUrlsPerSitemap, SITEMAP_URL_LIMIT), SITEMAP_URL_LIMIT);
			const shardCount = Math.ceil(sitemapUrls.length / maxUrls);
			if (shardCount <= 1) yield prepare(xmlAsset("/sitemap.xml", sitemapXml(sitemapUrls)));
			else {
				for (let id = 0; id < shardCount; id++) yield prepare(xmlAsset(`/sitemap/${id}.xml`, sitemapXml(sitemapUrls.slice(id * maxUrls, (id + 1) * maxUrls))));
				yield prepare(xmlAsset("/sitemap.xml", sitemapIndexXml(Array.from({ length: shardCount }, (_, id) => ({ url: absoluteUrl(seo.config.site.url, `/sitemap/${id}.xml`) })))));
			}
		}
		if (options.includeRobots ?? true) yield prepare(textAsset("/robots.txt", robotsTxt(createRobotsPolicy(seo, options.robots ?? {})), "text/plain; charset=utf-8"));
	}
	if (!seo.indexable && (options.includeHostHeaders ?? true)) yield prepare(textAsset("/_headers", headersFile({ "/*": { ...NOINDEX_HEADERS } }), "text/plain; charset=utf-8"));
}
/** Collect every static asset in memory. Prefer the iterator or Node writer for large catalogs. */
async function createCommerceSeoStaticAssets(seo, options = {}) {
	const assets = [];
	for await (const asset of iterateCommerceSeoStaticAssets(seo, options)) assets.push(asset);
	return assets;
}
function staticAssetResponse(asset) {
	return new Response(asset.body, {
		status: asset.status,
		headers: asset.headers
	});
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/astro/static.mjs
function routeParam(pathname) {
	return decodeURIComponent(pathname.slice(1));
}
/** Helpers for a prerendered `src/pages/[...commerceSeo].ts` endpoint. */
function createAstroSeoStaticEndpoint(seo, options = {}) {
	const getStaticPaths = (async () => (await createCommerceSeoStaticAssets(seo, options)).map((asset) => ({
		params: { commerceSeo: routeParam(asset.pathname) },
		props: { asset }
	})));
	const GET = ({ props }) => staticAssetResponse(props.asset);
	return {
		getStaticPaths,
		GET
	};
}
// src/pages/[...commerceSeo].ts
var ____commerceSeo__exports = /* @__PURE__ */ __exportAll({
	GET: () => GET,
	getStaticPaths: () => getStaticPaths
});
/**
* Emits every SEO asset at build time from one route: robots.txt, sitemap.xml (sharded when
* needed), llms.txt, sitemap.md, and a `.md` mirror for each product and category.
*
* A rest param, so it only handles paths no other page claims.
*/
var { getStaticPaths, GET } = createAstroSeoStaticEndpoint(seo);
// \0virtual:astro:page:src/pages/[...commerceSeo]@_@ts
var page = () => ____commerceSeo__exports;
export { page };

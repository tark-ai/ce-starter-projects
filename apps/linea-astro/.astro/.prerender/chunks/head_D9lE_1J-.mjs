// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/utils.mjs
function absoluteUrl(origin, pathOrUrl) {
	if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
	return new URL(pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`, `${origin.replace(/\/+$/, "")}/`).toString();
}
/**
* A manifest's records as the absolute-URL entries every discovery surface consumes.
*
* Written once because two entries built from one manifest must not differ: `seo.routeSpace()` feeds
* the sitemap and the request handler, while static generation needs the manifest object *as well*
* as its entries and so cannot go through `routeSpace()` alone. Restating this map in both places is
* how the two would drift.
*/
function routeSpaceEntries(manifest, origin) {
	return manifest.list().map((record) => ({
		kind: record.kind,
		url: absoluteUrl(origin, record.path),
		record
	}));
}
function markdownUrl(url) {
	const parsed = new URL(url);
	if (!parsed.pathname.endsWith(".md")) parsed.pathname = `${parsed.pathname.replace(/\/$/, "") || "/index"}.md`;
	return parsed.toString();
}
/**
* Whether two absolute URLs address the same document, ignoring query and fragment.
* Origin is part of identity: the same pathname on a different host is a different file.
*/
function sameDocumentUrl(a, b) {
	const left = new URL(a);
	const right = new URL(b);
	return left.origin === right.origin && left.pathname === right.pathname;
}
/**
* Escape catalog text for inclusion in a Markdown document.
*
* These documents are what `llms.txt` points agents at, and their content is catalog- and
* CMS-authored — in a multi-vendor or review-fed store, not necessarily by the merchant. Link
* syntax has to go: a product named `M](https://evil.example) [x` otherwise closes the link it is
* rendered inside and points the first one off-site. Angle brackets go too, because Markdown
* passes inline HTML straight through.
*/
function escapeMarkdown(text) {
	return text.replace(/\\/g, "\\\\").replace(/([|*_`\[\]<>])/g, "\\$1").replace(/^#/gm, "\\#");
}
function htmlToPlainText(html) {
	return html.replace(/<\s*(br|\/p|\/li|\/h[1-6]|\/div)\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, "\"").replace(/&#39;/gi, "'").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function singleLine(text, max) {
	const line = text.replace(/\s+/g, " ").trim();
	if (!max || line.length <= max) return line;
	return `${line.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}
function formatMoney(amount, currency, locale = "en") {
	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency
	}).format(amount);
}
function table(headers, rows) {
	if (!rows.length) return "";
	return [
		`| ${headers.join(" | ")} |`,
		`|${headers.map(() => "---").join("|")}|`,
		...rows.map((r) => `| ${r.join(" | ")} |`)
	].join("\n");
}
function markdownFrontmatter(values) {
	return [
		"---",
		...Object.entries(values).filter((entry) => entry[1] !== void 0).map(([key, value]) => `${key}: ${typeof value === "string" ? JSON.stringify(value) : String(value)}`),
		"---"
	].join("\n");
}
function attributeValue(attribute) {
	if (attribute.type === "color") return attribute.value.name;
	if (attribute.type === "multi-select") return attribute.value.join(", ");
	if (attribute.type === "boolean") return attribute.value ? "Yes" : "No";
	return String(attribute.value ?? "");
}
function optionValues(option) {
	return option.value.map((value) => typeof value === "string" ? value : value.name ?? "").filter(Boolean);
}
function flattenCategories(categories) {
	const seen = /* @__PURE__ */ new Set();
	const output = [];
	const visit = (category) => {
		if (seen.has(category.id)) return;
		seen.add(category.id);
		output.push(category);
		for (const child of category.child_categories ?? []) visit(child);
	};
	for (const category of categories) visit(category);
	return output;
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/jsonld.mjs
var SCHEMA = "https://schema.org";
/**
* The variant properties Google matches for product variant rich results **whose range is `Text`**.
* Each is also a native Schema.org `Product` property, so a recognized axis is emitted both in
* `variesBy` and directly on each variant, carrying the merchant's value exactly as written.
*
* Membership decides *how* an axis is emitted, never *whether* it is: anything not listed becomes an
* `additionalProperty` plus its plain-text name in `variesBy`. No catalog option is dropped either way.
*
* Google's sixth property, `suggestedAge`, is absent for a structural reason rather than a judgment
* about values. Its range is `QuantitativeValue` — `{ minValue: 13, unitCode: "ANN" }` — which a
* free-text catalog option cannot express. Deriving one would mean deciding which value formats are
* acceptable (`13+` but not `13 plus`?), making this package opinionated about merchant data and
* silently downgrading anything it failed to parse. `additionalProperty` carries the real value
* losslessly instead. This is worth revisiting only if the catalog gains structured numeric options.
*
* @see https://developers.google.com/search/docs/appearance/structured-data/product-variants
*/
var GOOGLE_VARIANT_PROPERTIES = [
	"color",
	"size",
	"material",
	"pattern",
	"suggestedGender"
];
/**
* Match an option key against a Schema.org property name, ignoring case and separators, so a
* catalog that names its option `suggested_gender`, `Suggested Gender`, or `suggestedGender` all
* resolve to the same property.
*
* Matching is exact by design. A merchant who names the property gets the property; this never
* guesses that a differently named option means the same thing, which is why an option keyed
* `gender` is not read as `suggestedGender`.
*/
function matchKey(key) {
	return key.trim().toLowerCase().replace(/[\s_-]+/g, "");
}
var VARIANT_DIMENSIONS = Object.fromEntries(GOOGLE_VARIANT_PROPERTIES.map((property) => [matchKey(property), property]));
function availability(inStock) {
	if (inStock) return `${SCHEMA}/InStock`;
	return `${SCHEMA}/OutOfStock`;
}
function variantAxis(option) {
	const property = option.type === "color" ? "color" : VARIANT_DIMENSIONS[matchKey(option.key)] ?? null;
	const name = option.name.trim() || option.key.trim();
	if (!property) return {
		property: null,
		term: name,
		name
	};
	return {
		property,
		term: `${SCHEMA}/${property}`,
		name
	};
}
/**
* The chosen value of every variant axis, split by whether Schema.org defines a property for it.
* Spreading the result onto a variant `Product` yields native properties for recognized axes and a
* single `additionalProperty` array for the rest.
*/
function variantAttributes(variant, options) {
	const properties = {};
	const additionalProperty = [];
	for (const option of options) {
		const associated = variant.associated_options[option.key];
		if (!associated) continue;
		const value = typeof associated.value === "string" ? associated.value : associated.value.name;
		if (!value) continue;
		const axis = variantAxis(option);
		if (axis.property) properties[axis.property] = value;
		else additionalProperty.push({
			"@type": "PropertyValue",
			name: axis.name,
			value
		});
	}
	return {
		...properties,
		...additionalProperty.length ? { additionalProperty } : {}
	};
}
/**
* Merchandising attributes as `PropertyValue`, the Schema.org vehicle for catalog-defined facts.
*
* A catalog commonly repeats a variant axis as a product-level attribute — a ring listed as
* `metal: Gold` while also varying by metal. Emitting both would have the `ProductGroup` assert one
* fixed value for a property it simultaneously declares in `variesBy`, so axes are excluded here and
* left to the variants that actually differ by them.
*/
function productAdditionalProperty(attributes, variantAxisKeys = /* @__PURE__ */ new Set()) {
	const properties = attributes.flatMap((attribute) => {
		if (variantAxisKeys.has(matchKey(attribute.key))) return [];
		const value = attributeValue(attribute).trim();
		const name = attribute.name.trim() || attribute.key.trim();
		return value && name ? [{
			"@type": "PropertyValue",
			name,
			value
		}] : [];
	});
	return properties.length ? properties : void 0;
}
/** `undefined` for a variant with no pricing configured: an `Offer` without a price is not an offer. */
function variantOffer(variant, url) {
	const { pricing } = variant;
	if (!pricing) return void 0;
	const offer = {
		"@type": "Offer",
		url,
		priceCurrency: pricing.currency,
		price: pricing.selling_price,
		availability: availability(variant.stock_available),
		sku: variant.sku ?? void 0
	};
	if (pricing.listing_price > pricing.selling_price) offer.priceSpecification = [{
		"@type": "UnitPriceSpecification",
		price: pricing.selling_price,
		priceCurrency: pricing.currency
	}, {
		"@type": "UnitPriceSpecification",
		price: pricing.listing_price,
		priceCurrency: pricing.currency,
		priceType: `${SCHEMA}/StrikethroughPrice`
	}];
	return offer;
}
/**
* `Product` for a simple product, `ProductGroup` for one that varies.
*
* The return type is named rather than inferred: an inferred structural union spans ninety lines in
* a `.d.ts`, which is unreadable in a hover and pushes callers toward `unknown`.
*/
function productJsonLd(product, context) {
	const name = context.title ?? product.name;
	const description = context.description ?? product.description ?? product.short_description ?? void 0;
	const images = context.imageUrls ?? product.images.map((image) => image.url_zoom || image.url_standard);
	const brandName = context.brandName;
	const rating = product.reviews_count > 0 ? {
		"@type": "AggregateRating",
		ratingValue: product.reviews_rating_sum / product.reviews_count,
		reviewCount: product.reviews_count
	} : void 0;
	if (product.has_variant && product.variants.length > 0) {
		const options = product.variant_options ?? [];
		const variesBy = [...new Set(options.map((option) => variantAxis(option).term))];
		const variants = product.variants.map((variant) => {
			const variantUrl = context.variantUrls === void 0 ? `${context.url}${context.url.includes("?") ? "&" : "?"}variant=${encodeURIComponent(variant.slug)}` : context.variantUrls[variant.id];
			if (!variantUrl) return null;
			const variantImages = variant.images.map((image) => image.url_zoom || image.url_standard);
			return {
				"@type": "Product",
				"@id": `${variantUrl}#product`,
				url: variantUrl,
				name: variant.name || product.name,
				sku: variant.sku ?? void 0,
				inProductGroupWithID: product.id,
				description: variant.short_description ?? description,
				image: variantImages.length ? variantImages : images.length ? images : void 0,
				...variantAttributes(variant, options),
				offers: variantOffer(variant, variantUrl)
			};
		}).filter((variant) => variant !== null);
		return {
			"@context": SCHEMA,
			"@type": "ProductGroup",
			"@id": `${context.canonicalUrl}#product`,
			url: context.canonicalUrl,
			name,
			description,
			image: images.length ? images : void 0,
			productGroupID: product.id,
			variesBy: variesBy.length ? variesBy : void 0,
			additionalProperty: productAdditionalProperty(product.attributes, new Set(options.map((option) => matchKey(option.key)))),
			brand: brandName ? {
				"@type": "Brand",
				name: brandName
			} : void 0,
			aggregateRating: rating,
			...variants.length ? { hasVariant: variants } : {}
		};
	}
	const { pricing } = product;
	return {
		"@context": SCHEMA,
		"@type": "Product",
		"@id": `${context.canonicalUrl}#product`,
		url: context.canonicalUrl,
		name,
		description,
		image: images.length ? images : void 0,
		sku: product.sku ?? void 0,
		category: product.categories.map((category) => category.name).join(" > ") || void 0,
		additionalProperty: productAdditionalProperty(product.attributes),
		brand: brandName ? {
			"@type": "Brand",
			name: brandName
		} : void 0,
		aggregateRating: rating,
		offers: pricing ? {
			"@type": "Offer",
			url: context.url,
			priceCurrency: pricing.currency,
			price: pricing.selling_price,
			availability: availability(product.stock_available),
			sku: product.sku ?? void 0,
			...pricing.listing_price > pricing.selling_price ? { priceSpecification: [{
				"@type": "UnitPriceSpecification",
				price: pricing.selling_price,
				priceCurrency: pricing.currency
			}, {
				"@type": "UnitPriceSpecification",
				price: pricing.listing_price,
				priceCurrency: pricing.currency,
				priceType: `${SCHEMA}/StrikethroughPrice`
			}] } : {}
		} : void 0
	};
}
/**
* `CollectionPage` for a category.
*
* Typed to the two fields it reads rather than to `Category`, so a page that knows its category by
* name — a CMS-fronted storefront resolving a route to a name and a slug, never to a catalog record
* — can call this without fabricating a full SDK entity or casting one into being.
*/
function categoryJsonLd(category, context) {
	return {
		"@context": SCHEMA,
		"@type": "CollectionPage",
		"@id": `${context.canonicalUrl}#collection`,
		url: context.canonicalUrl,
		name: context.title ?? category.name,
		description: context.description ?? category.description ?? void 0
	};
}
function organizationJsonLd(site) {
	return {
		"@context": SCHEMA,
		"@type": "Organization",
		"@id": `${site.url.replace(/\/+$/, "")}#organization`,
		name: site.brandName ?? site.name,
		url: site.url,
		logo: site.logoUrl
	};
}
/**
* @param searchPath Search URL template, or `null`/`""` for a storefront with no search page — the
*   `SearchAction` is then omitted rather than pointing a crawler at a URL that 404s.
*/
function websiteJsonLd(site, searchPath = "/search?q={search_term_string}") {
	return {
		"@context": SCHEMA,
		"@type": "WebSite",
		"@id": `${site.url.replace(/\/+$/, "")}#website`,
		url: site.url,
		name: site.name,
		description: site.description,
		...searchPath ? { potentialAction: {
			"@type": "SearchAction",
			target: `${site.url.replace(/\/+$/, "")}${searchPath}`,
			"query-input": "required name=search_term_string"
		} } : {}
	};
}
function breadcrumbJsonLd(items) {
	return {
		"@context": SCHEMA,
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: item.name,
			item: item.url
		}))
	};
}
// ../../node_modules/.bun/@commercengine+seo@0.5.0+9d174af5d45cbe5e/node_modules/@commercengine/seo/dist/head.mjs
function serializeJsonLd(value) {
	return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
/**
* Open Graph and the `product` namespace use different availability vocabularies for the same fact,
* so each is stated in its own terms rather than repeating one value under both names.
*/
function availabilityTerms(inStock) {
	if (inStock) return {
		og: "instock",
		product: "in stock"
	};
	return {
		og: "outofstock",
		product: "out of stock"
	};
}
/**
* The Open Graph commerce block for a product page.
*
* Emitted separately from the generic head so adapters whose metadata layer cannot express
* `og:type: product` can still render these tags verbatim. Both the legacy `og:` price namespace
* and the current `product:` namespace are emitted, which is what commerce scrapers read in practice.
*
* A product with variants has no product-level pricing, so its price tags state the price of the
* variant marked `is_default`. With no default variant, or no pricing configured, no price tags are
* emitted rather than a price picked from an arbitrary variant.
*/
function productOpenGraphMeta(product) {
	const availability = availabilityTerms(product.stock_available);
	const pricing = product.pricing ?? product.variants.find((variant) => variant.is_default)?.pricing ?? null;
	return [
		{
			property: "og:type",
			content: "product"
		},
		...pricing ? [{
			property: "og:price:amount",
			content: String(pricing.selling_price)
		}, {
			property: "og:price:currency",
			content: pricing.currency
		}] : [],
		{
			property: "og:availability",
			content: availability.og
		},
		...pricing ? [{
			property: "product:price:amount",
			content: String(pricing.selling_price)
		}, {
			property: "product:price:currency",
			content: pricing.currency
		}] : [],
		{
			property: "product:availability",
			content: availability.product
		}
	];
}
function head(input) {
	const { title, description, canonicalUrl, markdownUrl, siteName, imageUrls, jsonLd, indexable } = input;
	return {
		title,
		meta: [
			...indexable ? [] : [{
				name: "robots",
				content: "noindex, nofollow"
			}],
			...description ? [{
				name: "description",
				content: description
			}] : [],
			...input.openGraph ?? [{
				property: "og:type",
				content: "website"
			}],
			{
				property: "og:title",
				content: title
			},
			...description ? [{
				property: "og:description",
				content: description
			}] : [],
			{
				property: "og:url",
				content: canonicalUrl
			},
			{
				property: "og:site_name",
				content: siteName
			},
			{
				name: "twitter:card",
				content: imageUrls.length ? "summary_large_image" : "summary"
			},
			{
				name: "twitter:title",
				content: title
			},
			...description ? [{
				name: "twitter:description",
				content: description
			}] : [],
			...imageUrls.flatMap((url) => [{
				property: "og:image",
				content: url
			}, {
				name: "twitter:image",
				content: url
			}])
		],
		links: [{
			rel: "canonical",
			href: canonicalUrl
		}, ...markdownUrl ? [{
			rel: "alternate",
			type: "text/markdown",
			href: markdownUrl
		}] : []],
		scripts: [{
			type: "application/ld+json",
			content: serializeJsonLd(jsonLd)
		}]
	};
}
/**
* Internal: a product's head from an already-resolved context.
*
* Not exported from the package. `seo.productPage()` is the supported way to build more than one
* surface from one resolution -- a second public entry point for the same thing would just be
* another name to choose between.
*/
function productHeadFromContext(seo, product, context) {
	return head({
		title: context.title ?? product.seo?.title ?? product.name,
		description: context.description ?? product.seo?.description ?? product.description ?? product.short_description ?? void 0,
		canonicalUrl: context.canonicalUrl,
		markdownUrl: context.markdownUrl,
		siteName: seo.config.site.name,
		imageUrls: context.imageUrls ?? product.images.map((image) => image.url_standard),
		jsonLd: productJsonLd(product, context),
		indexable: seo.indexable,
		openGraph: productOpenGraphMeta(product)
	});
}
/**
* A product's `<head>`: title, meta, canonical, `.md` alternate and JSON-LD.
*
* Resolves its own context. When a page needs the head *and* something else from the same product,
* use `seo.productPage()` instead -- it resolves once and hands back every renderer.
*/
async function createProductHead(seo, product, hint) {
	return productHeadFromContext(seo, product, await seo.productContext(product, hint));
}
/** Internal: a category's head from an already-resolved context. See {@link productHeadFromContext}. */
function categoryHeadFromContext(seo, category, context) {
	return head({
		title: context.title ?? category.name,
		description: context.description ?? category.description ?? void 0,
		canonicalUrl: context.canonicalUrl,
		markdownUrl: context.markdownUrl,
		siteName: seo.config.site.name,
		imageUrls: [],
		jsonLd: categoryJsonLd(category, context),
		indexable: seo.indexable
	});
}
/** A category's `<head>`. See {@link createProductHead}. */
async function createCategoryHead(seo, category, hint) {
	return categoryHeadFromContext(seo, category, await seo.categoryContext(category, hint));
}
export { table as C, singleLine as S, markdownFrontmatter as _, serializeJsonLd as a, routeSpaceEntries as b, organizationJsonLd as c, absoluteUrl as d, attributeValue as f, htmlToPlainText as g, formatMoney as h, productHeadFromContext as i, productJsonLd as l, flattenCategories as m, createCategoryHead as n, breadcrumbJsonLd as o, escapeMarkdown as p, createProductHead as r, categoryJsonLd as s, categoryHeadFromContext as t, websiteJsonLd as u, markdownUrl as v, sameDocumentUrl as x, optionValues as y };

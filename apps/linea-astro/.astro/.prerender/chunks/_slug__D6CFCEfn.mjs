import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { I as createAstro, L as createComponent, O as useProductDetail, T as LineaLink, n as Providers, t as $$Layout, w as useWishlist } from "./Layout_Cwp6gHWc.mjs";
import { a as serializeJsonLd, o as breadcrumbJsonLd } from "./head_D9lE_1J-.mjs";
import { n as site, t as seo } from "./seo_BDxDI4Yv.mjs";
import { C as BreadcrumbList, S as BreadcrumbLink, T as BreadcrumbSeparator, a as findVariantBySelection, b as Breadcrumb, c as hasAllOptionsSelected, l as optionQueryParamKey, n as ProductImageGallery, o as getDefaultVariant, r as ProductInfo$1, s as getVariantOptionSelection, t as ProductDescription, w as BreadcrumbPage, x as BreadcrumbItem } from "./product_DX8HXxdi.mjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { t as ProductCarousel } from "./ProductCarousel_BzgxSH2J.mjs";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { t as publicSdk } from "./storefront_BAILINrd.mjs";
// src/components/product/ProductInfo.tsx
var ProductInfo = ({ product, selectedVariantId, selectedOptions, allOptionsSelected, onOptionChange }) => {
	const { isInWishlist, toggleWishlist } = useWishlist();
	return /* @__PURE__ */ jsx(ProductInfo$1, {
		product,
		selectedVariantId,
		selectedOptions,
		allOptionsSelected,
		onOptionChange,
		LinkComponent: LineaLink,
		isInWishlist,
		onToggleWishlist: toggleWishlist
	});
};
// src/components/product/ProductContent.tsx
function getSearchParams() {
	if (typeof window === "undefined") return new URLSearchParams();
	return new URLSearchParams(window.location.search);
}
function getSlugFromPath() {
	if (typeof window === "undefined") return "";
	const parts = window.location.pathname.split("/");
	return parts[parts.length - 1] || "";
}
function ProductContent(props) {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsx(ProductContentInner, { ...props }) });
}
function ProductContentInner({ serverProduct, serverSimilarItems }) {
	const [searchParams, setSearchParams] = useState(getSearchParams);
	const slug = useMemo(getSlugFromPath, []);
	const clientDetail = useProductDetail(slug || "", { enabled: !serverProduct });
	const product = serverProduct ?? clientDetail.product;
	const isLoading = serverProduct ? false : clientDetail.isLoading;
	const optionKeys = useMemo(() => {
		if (!product?.has_variant || !product.variant_options) return [];
		return product.variant_options.map((option) => option.key);
	}, [product]);
	const selectedOptions = useMemo(() => {
		const selection = {};
		for (const optionKey of optionKeys) {
			const value = searchParams.get(optionQueryParamKey(optionKey));
			if (value) selection[optionKey] = value;
		}
		return selection;
	}, [optionKeys, searchParams]);
	const allOptionsSelected = useMemo(() => {
		if (!product?.has_variant) return false;
		if (optionKeys.length === 0) return true;
		return hasAllOptionsSelected(optionKeys, selectedOptions);
	}, [
		product,
		optionKeys,
		selectedOptions
	]);
	const variantFromUrl = useMemo(() => {
		if (!product?.has_variant) return null;
		const variantSlug = searchParams.get("variant");
		if (!variantSlug) return null;
		return product.variants.find((variant) => variant.slug === variantSlug) ?? null;
	}, [product, searchParams]);
	const selectedVariant = useMemo(() => {
		if (!product?.has_variant) return null;
		if (optionKeys.length === 0) return variantFromUrl ?? getDefaultVariant(product);
		return findVariantBySelection(product.variants, optionKeys, selectedOptions);
	}, [
		product,
		optionKeys,
		selectedOptions,
		variantFromUrl
	]);
	const replaceUrl = useCallback((nextParams) => {
		const newUrl = `${window.location.pathname}?${nextParams.toString()}`;
		window.history.replaceState(null, "", newUrl);
		setSearchParams(new URLSearchParams(nextParams));
	}, []);
	useEffect(() => {
		if (!product?.has_variant) return;
		const nextParams = new URLSearchParams(searchParams.toString());
		let changed = false;
		const hasAnyOptionParam = optionKeys.some((key) => nextParams.has(optionQueryParamKey(key)));
		if (optionKeys.length === 0) {
			const bootstrapVariant = variantFromUrl ?? getDefaultVariant(product);
			if (bootstrapVariant && nextParams.get("variant") !== bootstrapVariant.slug) {
				nextParams.set("variant", bootstrapVariant.slug);
				changed = true;
			}
			if (changed) replaceUrl(nextParams);
			return;
		}
		if (!hasAnyOptionParam) {
			const bootstrapVariant = variantFromUrl ?? getDefaultVariant(product);
			if (bootstrapVariant) {
				const defaultSelection = getVariantOptionSelection(bootstrapVariant, optionKeys);
				for (const optionKey of optionKeys) {
					const value = defaultSelection[optionKey];
					if (!value) continue;
					const queryKey = optionQueryParamKey(optionKey);
					if (nextParams.get(queryKey) !== value) {
						nextParams.set(queryKey, value);
						changed = true;
					}
				}
				if (nextParams.get("variant") !== bootstrapVariant.slug) {
					nextParams.set("variant", bootstrapVariant.slug);
					changed = true;
				}
			}
		} else if (selectedVariant) {
			if (nextParams.get("variant") !== selectedVariant.slug) {
				nextParams.set("variant", selectedVariant.slug);
				changed = true;
			}
		} else if (variantFromUrl) {
			const variantSelection = getVariantOptionSelection(variantFromUrl, optionKeys);
			let filledMissingOption = false;
			for (const optionKey of optionKeys) {
				const queryKey = optionQueryParamKey(optionKey);
				if (nextParams.has(queryKey)) continue;
				const value = variantSelection[optionKey];
				if (!value) continue;
				nextParams.set(queryKey, value);
				changed = true;
				filledMissingOption = true;
			}
			if (!filledMissingOption && nextParams.has("variant")) {
				nextParams.delete("variant");
				changed = true;
			}
		} else if (nextParams.has("variant")) {
			nextParams.delete("variant");
			changed = true;
		}
		if (changed) replaceUrl(nextParams);
	}, [
		product,
		searchParams,
		optionKeys,
		variantFromUrl,
		selectedVariant,
		replaceUrl
	]);
	const handleOptionChange = useCallback((optionKey, optionValue) => {
		if (!product?.has_variant) return;
		const nextParams = new URLSearchParams(searchParams.toString());
		nextParams.set(optionQueryParamKey(optionKey), optionValue);
		const nextSelection = {};
		for (const key of optionKeys) {
			const value = nextParams.get(optionQueryParamKey(key));
			if (value) nextSelection[key] = value;
		}
		const matchedVariant = findVariantBySelection(product.variants, optionKeys, nextSelection);
		if (matchedVariant) nextParams.set("variant", matchedVariant.slug);
		else nextParams.delete("variant");
		replaceUrl(nextParams);
	}, [
		product,
		searchParams,
		optionKeys,
		replaceUrl
	]);
	const displayImages = selectedVariant?.images?.length ? selectedVariant.images : product?.images ?? [];
	const categoryName = product?.categories?.[0]?.name;
	const categorySlug = product?.categories?.[0]?.slug;
	if (isLoading) return /* @__PURE__ */ jsx("main", {
		className: "pt-6 px-6",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 lg:grid-cols-2 gap-0",
			children: [/* @__PURE__ */ jsx("div", { className: "aspect-square bg-muted/20 animate-pulse" }), /* @__PURE__ */ jsxs("div", {
				className: "lg:pl-12 mt-8 lg:mt-0 space-y-4",
				children: [
					/* @__PURE__ */ jsx("div", { className: "h-4 w-24 bg-muted/20 animate-pulse" }),
					/* @__PURE__ */ jsx("div", { className: "h-8 w-48 bg-muted/20 animate-pulse" }),
					/* @__PURE__ */ jsx("div", { className: "h-6 w-20 bg-muted/20 animate-pulse" })
				]
			})]
		})
	});
	if (!product) return /* @__PURE__ */ jsx("main", {
		className: "pt-6 px-6 text-center py-24",
		children: /* @__PURE__ */ jsx("p", {
			className: "text-sm font-light text-muted-foreground",
			children: "Product not found."
		})
	});
	return /* @__PURE__ */ jsxs("main", {
		className: "pt-6",
		children: [/* @__PURE__ */ jsxs("section", {
			className: "w-full px-6",
			children: [/* @__PURE__ */ jsx("div", {
				className: "lg:hidden mb-6",
				children: /* @__PURE__ */ jsx(Breadcrumb, { children: /* @__PURE__ */ jsxs(BreadcrumbList, { children: [
					/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbLink, {
						asChild: true,
						children: /* @__PURE__ */ jsx("a", {
							href: "/",
							children: "Home"
						})
					}) }),
					categoryName && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(BreadcrumbSeparator, {}), /* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbLink, {
						asChild: true,
						children: /* @__PURE__ */ jsx("a", {
							href: `/category/${categorySlug}`,
							children: categoryName
						})
					}) })] }),
					/* @__PURE__ */ jsx(BreadcrumbSeparator, {}),
					/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbPage, { children: product.name }) })
				] }) })
			}), /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-0",
				children: [/* @__PURE__ */ jsx(ProductImageGallery, {
					images: displayImages,
					productName: product.name
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:pl-12 mt-8 lg:mt-0 lg:sticky lg:top-6 lg:h-fit",
					children: [/* @__PURE__ */ jsx(ProductInfo, {
						product,
						selectedVariantId: selectedVariant?.id ?? null,
						selectedOptions,
						allOptionsSelected,
						onOptionChange: handleOptionChange
					}), /* @__PURE__ */ jsx(ProductDescription, { product })]
				})]
			})]
		}), /* @__PURE__ */ jsxs("section", {
			className: "w-full mt-16 lg:mt-24",
			children: [/* @__PURE__ */ jsx("div", {
				className: "mb-4 px-6",
				children: /* @__PURE__ */ jsx("h2", {
					className: "text-sm font-light text-foreground",
					children: "You might also like"
				})
			}), /* @__PURE__ */ jsx(ProductCarousel, {
				productId: product.id,
				serverProducts: serverSimilarItems
			})]
		})]
	});
}
// src/pages/product/[slug].astro
var _slug__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Slug,
	file: () => $$file,
	getStaticPaths: () => getStaticPaths,
	url: () => $$url
});
createAstro("https://linea-astro.demo.commercengine.com");
async function getStaticPaths() {
	const { data } = await publicSdk.catalog.listProducts({ limit: 100 });
	return (data?.products ?? []).map((p) => ({ params: { slug: p.slug || p.id } }));
}
var $$Slug = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Slug;
	const { slug } = Astro.params;
	const [productResult, similarResult] = await Promise.all([publicSdk.catalog.getProductDetail({ product_id: slug }), publicSdk.catalog.listSimilarProducts({ product_id: [slug] })]);
	const product = productResult.data?.product;
	const similarItems = similarResult.data?.products ?? [];
	const productName = product?.name ?? "Product";
	const productTitle = `${productName} | LINEA`;
	const productDescription = product?.short_description || `Shop ${productName} from LINEA. Discover timeless elegance with our curated collection of fine jewelry.`;
	const productImage = product?.images?.[0]?.url_standard || product?.images?.[0]?.url_zoom || product?.images?.[0]?.url_thumbnail || "/og-image.jpg";
	const page = product ? await seo.productPage(product, {
		path: `/product/${slug}`,
		slug
	}) : void 0;
	let seoHead = page?.head();
	if (product && page && seoHead) {
		const category = product.categories?.[0];
		const categoryUrl = category ? await seo.categoryUrl(category) : null;
		const breadcrumb = breadcrumbJsonLd([
			{
				name: "Home",
				url: site.url
			},
			...category?.name && categoryUrl ? [{
				name: category.name,
				url: categoryUrl
			}] : [],
			{
				name: product.name,
				url: page.context.canonicalUrl
			}
		]);
		seoHead = {
			...seoHead,
			scripts: [...seoHead.scripts, {
				type: "application/ld+json",
				content: serializeJsonLd(breadcrumb)
			}]
		};
	}
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"seoHead": seoHead,
		"title": productTitle,
		"description": productDescription,
		"image": productImage,
		"ogType": "product",
		"noindex": !product
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "ProductContent", ProductContent, {
		"client:idle": true,
		"serverProduct": product,
		"serverSimilarItems": similarItems,
		"client:component-hydration": "idle",
		"client:component-path": "/src/components/product/ProductContent.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/product/[slug].astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/product/[slug].astro";
var $$url = "/product/[slug]";
// \0virtual:astro:page:src/pages/product/[slug]@_@astro
var page = () => _slug__exports;
export { page };

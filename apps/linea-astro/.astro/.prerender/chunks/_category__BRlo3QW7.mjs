import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { O as unescapeHTML, d as Fragment$2, u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { D as useListSkus, E as useCategories, I as createAstro, L as createComponent, T as LineaLink, k as useSearchProducts, n as Providers, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
import { a as serializeJsonLd, o as breadcrumbJsonLd, s as categoryJsonLd } from "./head_D9lE_1J-.mjs";
import { useEffect, useMemo, useRef, useState } from "react";
import { n as CategoryHeader$1, r as FilterSortBar, t as ProductGrid } from "./ProductGrid_DAHkbVJf.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
import { n as site, t as seo } from "./seo_BDxDI4Yv.mjs";
import { t as publicSdk } from "./storefront_BAILINrd.mjs";
// src/components/category/CategoryHeader.tsx
var CategoryHeader = ({ category }) => {
	return /* @__PURE__ */ jsx(CategoryHeader$1, {
		category,
		LinkComponent: LineaLink
	});
};
// src/components/category/CategoryContent.tsx
function buildFilter(categoryName, userFilters) {
	const conditions = [];
	if (categoryName) conditions.push(`categories.name = '${categoryName}'`);
	const priceRange = userFilters.price_range;
	if (priceRange) conditions.push(`pricing.selling_price ${priceRange.min} TO ${priceRange.max}`);
	const minRating = userFilters.min_rating;
	if (minRating != null) conditions.push(`rating >= ${minRating}`);
	for (const [key, values] of Object.entries(userFilters)) {
		if (key === "price_range" || key === "min_rating") continue;
		if (!Array.isArray(values) || values.length === 0) continue;
		if (values.length === 1) conditions.push(`${key} = '${values[0]}'`);
		else conditions.push(values.map((v) => `${key} = '${v}'`));
	}
	return conditions;
}
function CategoryContent(props) {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsx(CategoryContentInner, { ...props }) });
}
function CategoryContentInner({ category, initialSkus, initialPagination }) {
	const decoded = decodeURIComponent(category);
	const [filtersOpen, setFiltersOpen] = useState(false);
	const [page, setPage] = useState(1);
	const [filters, setFilters] = useState({});
	const { categories } = useCategories();
	const matchedCategory = categories.find((c) => c.slug === category);
	const categoryId = matchedCategory?.id;
	const categoryName = matchedCategory?.name;
	const hasUserFilters = Object.keys(filters).length > 0;
	const hasPaginated = page > 1;
	const listSkusResult = useListSkus({
		page,
		limit: 20,
		category_id: categoryId ? [categoryId] : void 0,
		enabled: !hasUserFilters && hasPaginated
	});
	const searchEnabled = hasUserFilters || filtersOpen;
	const filter = useMemo(() => buildFilter(categoryName, filters), [categoryName, filters]);
	const searchResult = useSearchProducts({
		query: "",
		page,
		limit: 20,
		facets: ["*"],
		filter: filter.length > 0 ? filter : void 0,
		enabled: searchEnabled
	});
	const baseFacetsRef = useRef({
		distribution: {},
		stats: {}
	});
	const searchDistribution = searchResult.facetDistribution;
	const searchStats = searchResult.facetStats;
	useEffect(() => {
		const hasData = Object.keys(searchDistribution).length > 0;
		if (!hasUserFilters && hasData) baseFacetsRef.current = {
			distribution: searchDistribution,
			stats: searchStats
		};
	}, [
		hasUserFilters,
		searchDistribution,
		searchStats
	]);
	const baseFacetDistribution = Object.keys(baseFacetsRef.current.distribution).length > 0 ? baseFacetsRef.current.distribution : searchDistribution;
	const baseFacetStats = Object.keys(baseFacetsRef.current.stats).length > 0 ? baseFacetsRef.current.stats : searchStats;
	const useInitialData = !hasUserFilters && !hasPaginated;
	const skus = hasUserFilters ? searchResult.skus : useInitialData ? initialSkus : listSkusResult.skus;
	const pagination = hasUserFilters ? searchResult.pagination : useInitialData ? initialPagination : listSkusResult.pagination;
	const isLoading = hasUserFilters ? searchResult.isLoading : useInitialData ? false : listSkusResult.isLoading;
	const currency = skus[0]?.pricing?.currency ?? "INR";
	const handlePageChange = (newPage) => {
		setPage(newPage);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleFiltersChange = (newFilters) => {
		setFilters(newFilters);
		setPage(1);
	};
	return /* @__PURE__ */ jsxs("main", {
		className: "pt-6",
		children: [
			/* @__PURE__ */ jsx(CategoryHeader, { category: decoded || "All Products" }),
			/* @__PURE__ */ jsx(FilterSortBar, {
				filtersOpen,
				setFiltersOpen,
				itemCount: pagination?.total_records ?? 0,
				currency,
				baseFacetDistribution,
				baseFacetStats,
				facetDistribution: searchResult.facetDistribution,
				filters,
				onFiltersChange: handleFiltersChange
			}),
			/* @__PURE__ */ jsx(ProductGrid, {
				skus,
				isLoading,
				pagination,
				onPageChange: handlePageChange
			})
		]
	});
}
// src/pages/category/[category].astro
var _category__exports = /* @__PURE__ */ __exportAll({
	default: () => $$Category,
	file: () => $$file,
	getStaticPaths: () => getStaticPaths,
	url: () => $$url
});
createAstro("https://linea-astro.demo.commercengine.com");
async function getStaticPaths() {
	const { data } = await publicSdk.catalog.listCategories();
	const paths = (data?.categories ?? []).map((c) => ({
		params: { category: c.slug ?? c.id },
		props: { categoryData: c }
	}));
	paths.push({
		params: { category: "shop" },
		props: { categoryData: null }
	});
	return paths;
}
var $$Category = createComponent(async ($$result, $$props, $$slots) => {
	const Astro = $$result.createAstro($$props, $$slots);
	Astro.self = $$Category;
	const { category } = Astro.params;
	const { categoryData } = Astro.props;
	const displayName = categoryData?.name ?? (category ? category.charAt(0).toUpperCase() + category.slice(1) : "All Products");
	const { data: skusData } = await publicSdk.catalog.listSkus({
		page: 1,
		limit: 20,
		category_id: categoryData?.id ? [categoryData.id] : void 0
	});
	const categoryDescription = `${displayName} at LINEA. Discover our curated collection of minimalist jewelry crafted for the modern individual.`;
	const path = `/category/${category}`;
	const page = categoryData ? await seo.categoryPage({
		...categoryData,
		description: categoryData.description || categoryDescription
	}, {
		path,
		slug: category
	}) : void 0;
	const context = page?.context ?? seo.pageContext({
		path,
		title: displayName,
		markdown: false
	});
	const breadcrumb = serializeJsonLd(breadcrumbJsonLd([{
		name: "Home",
		url: site.url
	}, {
		name: displayName,
		url: context.canonicalUrl
	}]));
	const pageHead = page?.head();
	const seoHead = pageHead && {
		...pageHead,
		scripts: [...pageHead.scripts, {
			type: "application/ld+json",
			content: breadcrumb
		}]
	};
	const shopCollection = page ? void 0 : serializeJsonLd(categoryJsonLd({
		name: displayName,
		description: categoryDescription
	}, context));
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"seoHead": seoHead,
		"title": `${displayName} | LINEA`,
		"description": categoryDescription,
		"noindex": !seo.indexable
	}, {
		"default": ($$result) => renderTemplate`${renderComponent($$result, "CategoryContent", CategoryContent, {
			"client:idle": true,
			"category": category,
			"initialSkus": skusData?.skus ?? [],
			"initialPagination": skusData?.pagination,
			"client:component-hydration": "idle",
			"client:component-path": "/src/components/category/CategoryContent.tsx",
			"client:component-export": "default"
		})}`,
		"head": ($$result) => renderTemplate`${renderComponent($$result, "Fragment", Fragment$2, { "slot": "head" }, { "default": ($$result) => renderTemplate`${shopCollection && renderTemplate`${renderComponent($$result, "Fragment", Fragment$2, {}, { "default": ($$result) => renderTemplate`<script type="application/ld+json">${unescapeHTML(breadcrumb)}<\/script><script type="application/ld+json">${unescapeHTML(shopCollection)}<\/script>` })}`}` })}`
	})}`;
}, "/src/pages/category/[category].astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/category/[category].astro";
var $$url = "/category/[category]";
// \0virtual:astro:page:src/pages/category/[category]@_@astro
var page = () => _category__exports;
export { page };

import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { L as createComponent, k as useSearchProducts, n as Providers, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
import { C as BreadcrumbList, S as BreadcrumbLink, T as BreadcrumbSeparator, b as Breadcrumb, w as BreadcrumbPage, x as BreadcrumbItem } from "./product_DX8HXxdi.mjs";
import { useEffect, useMemo, useRef, useState } from "react";
import { r as FilterSortBar, t as ProductGrid } from "./ProductGrid_DAHkbVJf.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/category/SearchContent.tsx
function buildFilter(userFilters) {
	const conditions = [];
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
function SearchContent() {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsx(SearchContentInner, {}) });
}
function SearchContentInner() {
	const [query] = useState(() => {
		if (typeof window === "undefined") return "";
		return new URLSearchParams(window.location.search).get("q") ?? "";
	});
	const [filtersOpen, setFiltersOpen] = useState(false);
	const [page, setPage] = useState(1);
	const [filters, setFilters] = useState({});
	const prevQuery = useRef(query);
	useEffect(() => {
		if (prevQuery.current !== query) {
			prevQuery.current = query;
			setPage(1);
			setFilters({});
		}
	}, [query]);
	const hasUserFilters = Object.keys(filters).length > 0;
	const filter = useMemo(() => buildFilter(filters), [filters]);
	const searchResult = useSearchProducts({
		query,
		page,
		limit: 20,
		facets: ["*"],
		filter: filter.length > 0 ? filter : void 0,
		enabled: !!query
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
	const currency = searchResult.skus[0]?.pricing?.currency ?? "INR";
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
			/* @__PURE__ */ jsxs("section", {
				className: "w-full px-6 mb-8",
				children: [/* @__PURE__ */ jsx("div", {
					className: "mb-6",
					children: /* @__PURE__ */ jsx(Breadcrumb, { children: /* @__PURE__ */ jsxs(BreadcrumbList, { children: [
						/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbLink, {
							asChild: true,
							children: /* @__PURE__ */ jsx("a", {
								href: "/",
								children: "Home"
							})
						}) }),
						/* @__PURE__ */ jsx(BreadcrumbSeparator, {}),
						/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbPage, { children: "Search" }) })
					] }) })
				}), /* @__PURE__ */ jsxs("h1", {
					className: "text-3xl md:text-4xl font-light text-foreground",
					children: [
						"Results for “",
						query,
						"”"
					]
				})]
			}),
			/* @__PURE__ */ jsx(FilterSortBar, {
				filtersOpen,
				setFiltersOpen,
				itemCount: searchResult.pagination?.total_records ?? 0,
				currency,
				baseFacetDistribution,
				baseFacetStats,
				facetDistribution: searchResult.facetDistribution,
				filters,
				onFiltersChange: handleFiltersChange
			}),
			/* @__PURE__ */ jsx(ProductGrid, {
				skus: searchResult.skus,
				isLoading: searchResult.isLoading,
				pagination: searchResult.pagination,
				onPageChange: handlePageChange
			})
		]
	});
}
// src/pages/search.astro
var search_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Search,
	file: () => $$file,
	url: () => $$url
});
var $$Search = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Search | LINEA",
		"description": "Search the full LINEA jewelry collection.",
		"noindex": true
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "SearchContent", SearchContent, {
		"client:idle": true,
		"client:component-hydration": "idle",
		"client:component-path": "/src/components/category/SearchContent.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/search.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/search.astro";
var $$url = "/search";
// \0virtual:astro:page:src/pages/search@_@astro
var page = () => search_exports;
export { page };

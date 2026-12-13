import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { O as unescapeHTML, u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { L as createComponent, M as IMAGEKIT_ENDPOINT, N as imagePaths, n as Providers, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
import { a as serializeJsonLd } from "./head_D9lE_1J-.mjs";
import { Image } from "@imagekit/react";
import { ArrowRight } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as ProductCarousel } from "./ProductCarousel_BzgxSH2J.mjs";
import { t as publicSdk } from "./storefront_BAILINrd.mjs";
// src/components/content/EditorialSection.tsx
var EditorialSection = () => {
	return /* @__PURE__ */ jsx("section", {
		className: "w-full mb-16 px-6",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-12 items-center",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "space-y-4 max-w-[630px]",
				children: [
					/* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-normal text-foreground leading-tight md:text-xl",
						children: "Jewelry Drawn From Shadows and Lines"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm font-light text-foreground leading-relaxed",
						children: "Linea was born from the meeting of two minds who saw beauty not just in ornament, but in structure. With backgrounds spanning architecture and fine arts, the founders believed that jewelry could be more than decoration — it could be an extension of space, light, and line."
					}),
					/* @__PURE__ */ jsxs("a", {
						href: "/about/our-story",
						className: "inline-flex items-center gap-1 text-sm font-light text-foreground hover:text-foreground/80 transition-colors duration-200",
						children: [/* @__PURE__ */ jsx("span", { children: "Read our full story" }), /* @__PURE__ */ jsx(ArrowRight, { size: 12 })]
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "order-first md:order-last",
				children: /* @__PURE__ */ jsx("div", {
					className: "w-full aspect-square overflow-hidden",
					children: /* @__PURE__ */ jsx(Image, {
						urlEndpoint: IMAGEKIT_ENDPOINT,
						src: imagePaths.founders,
						alt: "Linea founders - two women in minimalist jewelry",
						width: 1792,
						height: 1794,
						sizes: "(max-width: 768px) calc(100vw - 48px), calc(50vw - 48px)",
						transformation: [{ quality: 80 }],
						className: "w-full h-full object-cover"
					})
				})
			})]
		})
	});
};
// src/components/content/FiftyFiftySection.tsx
var FiftyFiftySection = () => {
	return /* @__PURE__ */ jsx("section", {
		className: "w-full mb-16 px-6",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 md:grid-cols-2 gap-6",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("a", {
				href: "/category/earrings",
				className: "block",
				children: /* @__PURE__ */ jsx("div", {
					className: "w-full aspect-square mb-3 overflow-hidden",
					children: /* @__PURE__ */ jsx(Image, {
						urlEndpoint: IMAGEKIT_ENDPOINT,
						src: imagePaths.earringsCollection,
						alt: "Earrings collection",
						width: 1788,
						height: 1792,
						sizes: "(max-width: 768px) calc(100vw - 48px), calc(50vw - 36px)",
						transformation: [{ quality: 80 }],
						loading: "eager",
						className: "w-full h-full object-cover hover:scale-105 transition-transform duration-300"
					})
				})
			}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				className: "text-sm font-normal text-foreground mb-1",
				children: "Organic Forms"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm font-light text-foreground",
				children: "Nature-inspired pieces with fluid, sculptural details"
			})] })] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("a", {
				href: "/category/bracelets",
				className: "block",
				children: /* @__PURE__ */ jsx("div", {
					className: "w-full aspect-square mb-3 overflow-hidden",
					children: /* @__PURE__ */ jsx(Image, {
						urlEndpoint: IMAGEKIT_ENDPOINT,
						src: imagePaths.linkBracelet,
						alt: "Chain link bracelet",
						width: 1742,
						height: 1744,
						sizes: "(max-width: 768px) calc(100vw - 48px), calc(50vw - 36px)",
						transformation: [{ quality: 80 }],
						className: "w-full h-full object-cover hover:scale-105 transition-transform duration-300"
					})
				})
			}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
				className: "text-sm font-normal text-foreground mb-1",
				children: "Chain Collection"
			}), /* @__PURE__ */ jsx("p", {
				className: "text-sm font-light text-foreground",
				children: "Refined links and connections in precious metals"
			})] })] })]
		})
	});
};
// src/components/content/LargeHero.tsx
var LargeHero = () => {
	return /* @__PURE__ */ jsxs("section", {
		className: "w-full mb-16 px-6",
		children: [/* @__PURE__ */ jsx("div", {
			className: "w-full aspect-[16/9] mb-3 overflow-hidden",
			children: /* @__PURE__ */ jsx(Image, {
				urlEndpoint: IMAGEKIT_ENDPOINT,
				src: imagePaths.heroImage,
				alt: "Modern jewelry collection",
				width: 2690,
				height: 1792,
				sizes: "calc(100vw - 48px)",
				transformation: [{ quality: 80 }],
				className: "w-full h-full object-cover",
				loading: "eager"
			})
		}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
			className: "text-sm font-normal text-foreground mb-1",
			children: "Modern Heritage"
		}), /* @__PURE__ */ jsx("p", {
			className: "text-sm font-light text-foreground",
			children: "Contemporary jewelry crafted with timeless elegance"
		})] })]
	});
};
// src/components/content/OneThirdTwoThirdsSection.tsx
var OneThirdTwoThirdsSection = () => {
	return /* @__PURE__ */ jsx("section", {
		className: "w-full mb-16 px-6",
		children: /* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-1",
				children: [/* @__PURE__ */ jsx("a", {
					href: "/category/rings",
					className: "block",
					children: /* @__PURE__ */ jsx("div", {
						className: "w-full h-[500px] lg:h-[800px] mb-3 overflow-hidden",
						children: /* @__PURE__ */ jsx(Image, {
							urlEndpoint: IMAGEKIT_ENDPOINT,
							src: imagePaths.organicEarring,
							alt: "Artisan crafted jewelry",
							width: 1590,
							height: 1592,
							sizes: "(max-width: 1024px) calc(100vw - 48px), calc(33vw - 40px)",
							transformation: [{ quality: 80 }],
							className: "w-full h-full object-cover hover:scale-105 transition-transform duration-300"
						})
					})
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					className: "text-sm font-normal text-foreground mb-1",
					children: "Artisan Craft"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm font-light text-foreground",
					children: "Handcrafted pieces with meticulous attention to detail"
				})] })]
			}), /* @__PURE__ */ jsxs("div", {
				className: "lg:col-span-2",
				children: [/* @__PURE__ */ jsx("a", {
					href: "/category/necklaces",
					className: "block",
					children: /* @__PURE__ */ jsx("div", {
						className: "w-full h-[500px] lg:h-[800px] mb-3 overflow-hidden",
						children: /* @__PURE__ */ jsx(Image, {
							urlEndpoint: IMAGEKIT_ENDPOINT,
							src: imagePaths.circularCollection,
							alt: "Circular jewelry collection",
							width: 1792,
							height: 1792,
							sizes: "(max-width: 1024px) calc(100vw - 48px), calc(67vw - 40px)",
							transformation: [{ quality: 80 }],
							className: "w-full h-full object-cover hover:scale-105 transition-transform duration-300"
						})
					})
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					className: "text-sm font-normal text-foreground mb-1",
					children: "Circular Elements"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm font-light text-foreground",
					children: "Geometric perfection meets contemporary minimalism"
				})] })]
			})]
		})
	});
};
// src/components/content/HomeContent.tsx
function HomeContent({ initialProducts }) {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsxs("main", {
		className: "pt-6",
		children: [
			/* @__PURE__ */ jsx(FiftyFiftySection, {}),
			/* @__PURE__ */ jsx(ProductCarousel, { serverProducts: initialProducts }),
			/* @__PURE__ */ jsx(LargeHero, {}),
			/* @__PURE__ */ jsx(OneThirdTwoThirdsSection, {}),
			/* @__PURE__ */ jsx(EditorialSection, {})
		]
	}) });
}
// src/pages/index.astro
var pages_exports = /* @__PURE__ */ __exportAll({
	default: () => $$Index,
	file: () => $$file,
	url: () => ""
});
var $$Index = createComponent(async ($$result, $$props, $$slots) => {
	const { data } = await publicSdk.catalog.listSkus({
		page: 1,
		limit: 6
	});
	const products = data?.skus ?? [];
	const siteUrl = "https://linea-astro.demo.commercengine.com";
	const websiteSchema = {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: "LINEA",
		url: siteUrl,
		potentialAction: {
			"@type": "SearchAction",
			target: {
				"@type": "EntryPoint",
				urlTemplate: `${siteUrl}/search?q={search_term_string}`
			},
			"query-input": "required name=search_term_string"
		}
	};
	const organizationSchema = {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: "Commerce Engine",
		url: "https://www.commercengine.io",
		logo: `${siteUrl}/favicon.svg`,
		description: "Commerce Engine is a headless e-commerce platform. LINEA is an open-source reference storefront built with Astro."
	};
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "LINEA — Commerce Engine + Astro Starter Template",
		"description": "LINEA is a production-ready e-commerce starter template built with Commerce Engine and Astro. A reference implementation featuring a minimalist jewelry storefront with full catalog, cart, checkout, and search."
	}, {
		"default": ($$result) => renderTemplate`${renderComponent($$result, "HomeContent", HomeContent, {
			"client:idle": true,
			"initialProducts": products,
			"client:component-hydration": "idle",
			"client:component-path": "/src/components/content/HomeContent.tsx",
			"client:component-export": "default"
		})}`,
		"head": ($$result) => renderTemplate`<script type="application/ld+json">${unescapeHTML(serializeJsonLd(websiteSchema))}<\/script><script type="application/ld+json">${unescapeHTML(serializeJsonLd(organizationSchema))}<\/script>`
	})}`;
}, "/src/pages/index.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/index.astro";
// \0virtual:astro:page:src/pages/index@_@astro
var page = () => pages_exports;
export { page };

import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { L as createComponent, n as Providers, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
import { t as Button } from "./button_DvZlCnFY.mjs";
import { i as PageHeader, n as ContentSection, t as AboutSidebar } from "./PageHeader_asBeIAYe.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/about/SizeGuideContent.tsx
function SizeGuideContent() {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsxs("div", {
		className: "flex",
		children: [/* @__PURE__ */ jsx("div", {
			className: "hidden lg:block",
			children: /* @__PURE__ */ jsx(AboutSidebar, {})
		}), /* @__PURE__ */ jsxs("main", {
			className: "w-full lg:w-[70vw] lg:ml-auto px-6",
			children: [
				/* @__PURE__ */ jsx(PageHeader, {
					title: "Size Guide",
					subtitle: "Find your perfect fit with our comprehensive sizing guide"
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Ring Sizing",
					children: /* @__PURE__ */ jsxs("div", {
						className: "space-y-8",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "bg-muted/10 rounded-lg p-8",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-light text-foreground mb-6",
								children: "How to Measure Your Ring Size"
							}), /* @__PURE__ */ jsxs("div", {
								className: "grid md:grid-cols-2 gap-8",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "space-y-4",
									children: [/* @__PURE__ */ jsx("h4", {
										className: "font-medium text-foreground",
										children: "Method 1: Using a Ring You Own"
									}), /* @__PURE__ */ jsxs("ol", {
										className: "list-decimal list-inside space-y-2 text-muted-foreground",
										children: [
											/* @__PURE__ */ jsx("li", { children: "Take a ring that fits comfortably on your desired finger" }),
											/* @__PURE__ */ jsx("li", { children: "Place it on a ruler and measure the inner diameter in millimeters" }),
											/* @__PURE__ */ jsx("li", { children: "Use our size chart below to find your size" })
										]
									})]
								}), /* @__PURE__ */ jsxs("div", {
									className: "space-y-4",
									children: [/* @__PURE__ */ jsx("h4", {
										className: "font-medium text-foreground",
										children: "Method 2: Using String or Paper"
									}), /* @__PURE__ */ jsxs("ol", {
										className: "list-decimal list-inside space-y-2 text-muted-foreground",
										children: [
											/* @__PURE__ */ jsx("li", { children: "Wrap string or paper around your finger where the ring will sit" }),
											/* @__PURE__ */ jsx("li", { children: "Mark where the material overlaps" }),
											/* @__PURE__ */ jsx("li", { children: "Measure the length in millimeters" }),
											/* @__PURE__ */ jsx("li", { children: "Divide by 3.14 to get the diameter" })
										]
									})]
								})]
							})]
						}), /* @__PURE__ */ jsx("div", {
							className: "overflow-x-auto",
							children: /* @__PURE__ */ jsxs("table", {
								className: "w-full border-collapse border border-border",
								children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
									className: "bg-muted/20",
									children: [
										/* @__PURE__ */ jsx("th", {
											className: "border border-border p-3 text-left font-light",
											children: "US Size"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "border border-border p-3 text-left font-light",
											children: "UK Size"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "border border-border p-3 text-left font-light",
											children: "EU Size"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "border border-border p-3 text-left font-light",
											children: "Diameter (mm)"
										}),
										/* @__PURE__ */ jsx("th", {
											className: "border border-border p-3 text-left font-light",
											children: "Circumference (mm)"
										})
									]
								}) }), /* @__PURE__ */ jsx("tbody", { children: [
									{
										us: "5",
										uk: "J",
										eu: "49",
										diameter: "15.6",
										circumference: "49.0"
									},
									{
										us: "5.5",
										uk: "K",
										eu: "50",
										diameter: "16.0",
										circumference: "50.2"
									},
									{
										us: "6",
										uk: "L",
										eu: "51",
										diameter: "16.4",
										circumference: "51.5"
									},
									{
										us: "6.5",
										uk: "M",
										eu: "52",
										diameter: "16.8",
										circumference: "52.8"
									},
									{
										us: "7",
										uk: "N",
										eu: "54",
										diameter: "17.2",
										circumference: "54.0"
									},
									{
										us: "7.5",
										uk: "O",
										eu: "55",
										diameter: "17.6",
										circumference: "55.3"
									},
									{
										us: "8",
										uk: "P",
										eu: "56",
										diameter: "18.0",
										circumference: "56.5"
									},
									{
										us: "8.5",
										uk: "Q",
										eu: "57",
										diameter: "18.4",
										circumference: "57.8"
									},
									{
										us: "9",
										uk: "R",
										eu: "59",
										diameter: "18.8",
										circumference: "59.1"
									}
								].map((size) => /* @__PURE__ */ jsxs("tr", {
									className: "hover:bg-muted/10",
									children: [
										/* @__PURE__ */ jsx("td", {
											className: "border border-border p-3",
											children: size.us
										}),
										/* @__PURE__ */ jsx("td", {
											className: "border border-border p-3",
											children: size.uk
										}),
										/* @__PURE__ */ jsx("td", {
											className: "border border-border p-3",
											children: size.eu
										}),
										/* @__PURE__ */ jsx("td", {
											className: "border border-border p-3",
											children: size.diameter
										}),
										/* @__PURE__ */ jsx("td", {
											className: "border border-border p-3",
											children: size.circumference
										})
									]
								}, `${size.us}-${size.uk}-${size.eu}`)) })]
							})
						})]
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Bracelet & Necklace Sizing",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid md:grid-cols-2 gap-12",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-6",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-light text-foreground",
								children: "Bracelet Sizes"
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Small"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "6.5\" - 7\""
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Medium"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "7\" - 7.5\""
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Large"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "7.5\" - 8\""
										})]
									})
								]
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-6",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-light text-foreground",
								children: "Necklace Lengths"
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Choker"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "14\" - 16\""
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Princess"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "17\" - 19\""
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Matinee"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "20\" - 24\""
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between py-2 border-b border-border",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-muted-foreground",
											children: "Opera"
										}), /* @__PURE__ */ jsx("span", {
											className: "text-foreground",
											children: "28\" - 36\""
										})]
									})
								]
							})]
						})]
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Need Help?",
					children: /* @__PURE__ */ jsxs("div", {
						className: "space-y-6",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-muted-foreground",
							children: "Still unsure about sizing? Our jewelry consultants are here to help you find the perfect fit. Download our printable size guide or schedule a virtual consultation."
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col sm:flex-row gap-4",
							children: [/* @__PURE__ */ jsx(Button, {
								variant: "outline",
								className: "rounded-none",
								children: "Download PDF Guide"
							}), /* @__PURE__ */ jsx(Button, {
								className: "rounded-none",
								children: "Schedule Consultation"
							})]
						})]
					})
				})
			]
		})]
	}) });
}
// src/pages/about/size-guide.astro
var size_guide_exports = /* @__PURE__ */ __exportAll({
	default: () => $$SizeGuide,
	file: () => $$file,
	url: () => $$url
});
var $$SizeGuide = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Size Guide | LINEA",
		"description": "Find your perfect fit with LINEA's comprehensive jewelry sizing guide for rings, bracelets, and necklaces."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "SizeGuideContent", SizeGuideContent, {
		"client:idle": true,
		"client:component-hydration": "idle",
		"client:component-path": "/src/components/about/SizeGuideContent.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/about/size-guide.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/about/size-guide.astro";
var $$url = "/about/size-guide";
// \0virtual:astro:page:src/pages/about/size-guide@_@astro
var page = () => size_guide_exports;
export { page };

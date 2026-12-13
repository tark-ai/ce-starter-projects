import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { L as createComponent, n as Providers, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
import { t as Button } from "./button_DvZlCnFY.mjs";
import { a as StoreMap, i as PageHeader, n as ContentSection, t as AboutSidebar } from "./PageHeader_asBeIAYe.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/about/StoreLocatorContent.tsx
function StoreLocatorContent() {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsxs("div", {
		className: "flex",
		children: [/* @__PURE__ */ jsx("div", {
			className: "hidden lg:block",
			children: /* @__PURE__ */ jsx(AboutSidebar, {})
		}), /* @__PURE__ */ jsxs("main", {
			className: "w-full lg:w-[70vw] lg:ml-auto px-6",
			children: [
				/* @__PURE__ */ jsx(PageHeader, {
					title: "Store Locator",
					subtitle: "Visit us in person for a personalized jewelry experience"
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Interactive Store Map",
					children: /* @__PURE__ */ jsx(StoreMap, {})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Our Locations",
					children: /* @__PURE__ */ jsx("div", {
						className: "grid gap-8",
						children: [
							{
								name: "LINEA Madison Avenue",
								address: "789 Madison Avenue, New York, NY 10065",
								phone: "+1 (212) 555-0123",
								hours: "Mon-Sat: 10AM-8PM, Sun: 12PM-6PM",
								services: [
									"Personal Shopping",
									"Custom Design",
									"Repairs",
									"Appraisals"
								]
							},
							{
								name: "LINEA Beverly Hills",
								address: "456 Rodeo Drive, Beverly Hills, CA 90210",
								phone: "+1 (310) 555-0456",
								hours: "Mon-Sat: 10AM-8PM, Sun: 12PM-6PM",
								services: [
									"Personal Shopping",
									"Custom Design",
									"VIP Suites",
									"Repairs"
								]
							},
							{
								name: "LINEA SoHo",
								address: "123 Spring Street, New York, NY 10012",
								phone: "+1 (212) 555-0789",
								hours: "Mon-Sat: 11AM-8PM, Sun: 12PM-7PM",
								services: [
									"Browse & Buy",
									"Repairs",
									"Gift Wrapping"
								]
							}
						].map((store) => /* @__PURE__ */ jsx("div", {
							className: "bg-background rounded-lg p-8 border border-border",
							children: /* @__PURE__ */ jsxs("div", {
								className: "grid md:grid-cols-2 gap-8",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "space-y-4",
									children: [
										/* @__PURE__ */ jsx("h3", {
											className: "text-xl font-light text-foreground",
											children: store.name
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "space-y-2 text-muted-foreground",
											children: [
												/* @__PURE__ */ jsx("p", { children: store.address }),
												/* @__PURE__ */ jsx("p", { children: store.phone }),
												/* @__PURE__ */ jsx("p", { children: store.hours })
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "flex flex-col sm:flex-row gap-3 pt-4",
											children: [/* @__PURE__ */ jsx(Button, {
												variant: "outline",
												className: "rounded-none",
												children: "Get Directions"
											}), /* @__PURE__ */ jsx(Button, {
												className: "rounded-none",
												children: "Book Appointment"
											})]
										})
									]
								}), /* @__PURE__ */ jsxs("div", {
									className: "space-y-4",
									children: [/* @__PURE__ */ jsx("h4", {
										className: "text-lg font-light text-foreground",
										children: "Available Services"
									}), /* @__PURE__ */ jsx("ul", {
										className: "grid grid-cols-2 gap-2",
										children: store.services.map((service) => /* @__PURE__ */ jsxs("li", {
											className: "text-sm text-muted-foreground flex items-center",
											children: [/* @__PURE__ */ jsx("span", { className: "w-2 h-2 bg-primary rounded-full mr-3 flex-shrink-0" }), service]
										}, service))
									})]
								})]
							})
						}, store.name))
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Private Appointments",
					children: /* @__PURE__ */ jsxs("div", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "text-lg text-muted-foreground leading-relaxed",
								children: "Experience personalized service with a private appointment. Our jewelry consultants will guide you through our collections, help with custom designs, and provide expert advice in a comfortable, private setting."
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid md:grid-cols-3 gap-8 mt-12",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "space-y-3",
										children: [/* @__PURE__ */ jsx("h4", {
											className: "text-lg font-light text-foreground",
											children: "Personal Shopping"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-muted-foreground text-sm",
											children: "One-on-one guidance to find the perfect piece for any occasion"
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "space-y-3",
										children: [/* @__PURE__ */ jsx("h4", {
											className: "text-lg font-light text-foreground",
											children: "Custom Design"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-muted-foreground text-sm",
											children: "Work with our designers to create a unique piece just for you"
										})]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "space-y-3",
										children: [/* @__PURE__ */ jsx("h4", {
											className: "text-lg font-light text-foreground",
											children: "Expert Services"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-muted-foreground text-sm",
											children: "Professional appraisals, repairs, and maintenance services"
										})]
									})
								]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "pt-8",
								children: /* @__PURE__ */ jsx(Button, {
									size: "lg",
									className: "rounded-none",
									children: "Schedule Your Appointment"
								})
							})
						]
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Virtual Consultations",
					children: /* @__PURE__ */ jsxs("div", {
						className: "bg-muted/10 rounded-lg p-8",
						children: [
							/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-light text-foreground mb-4",
								children: "Can't visit in person?"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-muted-foreground mb-6",
								children: "Book a virtual consultation with one of our jewelry experts. We'll showcase pieces via video call, answer your questions, and help you make the perfect selection from the comfort of your home."
							}),
							/* @__PURE__ */ jsx(Button, {
								variant: "outline",
								className: "rounded-none",
								children: "Book Virtual Consultation"
							})
						]
					})
				})
			]
		})]
	}) });
}
// src/pages/about/store-locator.astro
var store_locator_exports = /* @__PURE__ */ __exportAll({
	default: () => $$StoreLocator,
	file: () => $$file,
	url: () => $$url
});
var $$StoreLocator = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Store Locator | LINEA",
		"description": "Find a LINEA jewelry store near you. Visit our boutiques for a personalized shopping experience."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "StoreLocatorContent", StoreLocatorContent, {
		"client:idle": true,
		"client:component-hydration": "idle",
		"client:component-path": "/src/components/about/StoreLocatorContent.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/about/store-locator.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/about/store-locator.astro";
var $$url = "/about/store-locator";
// \0virtual:astro:page:src/pages/about/store-locator@_@astro
var page = () => store_locator_exports;
export { page };

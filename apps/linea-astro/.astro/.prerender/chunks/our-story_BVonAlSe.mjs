import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { L as createComponent, P as images, n as Providers, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
import { i as PageHeader, n as ContentSection, r as ImageTextBlock, t as AboutSidebar } from "./PageHeader_asBeIAYe.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/about/OurStoryContent.tsx
function OurStoryContent() {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsxs("div", {
		className: "flex",
		children: [/* @__PURE__ */ jsx("div", {
			className: "hidden lg:block",
			children: /* @__PURE__ */ jsx(AboutSidebar, {})
		}), /* @__PURE__ */ jsxs("main", {
			className: "w-full lg:w-[70vw] lg:ml-auto px-6",
			children: [
				/* @__PURE__ */ jsx(PageHeader, {
					title: "Our Story",
					subtitle: "A journey of passion, craftsmanship, and timeless elegance"
				}),
				/* @__PURE__ */ jsx(ContentSection, { children: /* @__PURE__ */ jsx(ImageTextBlock, {
					image: images.founders,
					imageAlt: "Company founders",
					title: "Founded on Passion",
					content: "LINEA Jewelry was born from a shared vision of creating timeless pieces that transcend fleeting trends. Our founders, united by their passion for exceptional craftsmanship and sustainable practices, established the brand with a commitment to creating jewelry that tells a story - your story.",
					imagePosition: "left"
				}) }),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Our Heritage",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid md:grid-cols-2 gap-12",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "space-y-6",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-light text-foreground",
								children: "Traditional Craftsmanship"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-muted-foreground leading-relaxed",
								children: "Every piece in our collection is meticulously handcrafted by skilled artisans who have honed their craft over generations. We honor traditional techniques while embracing modern innovation, ensuring each piece meets our exacting standards for quality and beauty."
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-6",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-xl font-light text-foreground",
								children: "Sustainable Future"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-muted-foreground leading-relaxed",
								children: "We believe luxury and sustainability can coexist beautifully. Our commitment to ethical sourcing, recycled materials, and responsible manufacturing practices ensures that every piece you wear contributes to a more sustainable future."
							})]
						})]
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Our Values",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid md:grid-cols-3 gap-8",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ jsx("h3", {
									className: "text-lg font-light text-foreground",
									children: "Excellence"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-muted-foreground",
									children: "We pursue perfection in every detail, from the initial design concept to the final polish."
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ jsx("h3", {
									className: "text-lg font-light text-foreground",
									children: "Authenticity"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-muted-foreground",
									children: "Each piece reflects genuine craftsmanship and tells an authentic story of artistry and care."
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [/* @__PURE__ */ jsx("h3", {
									className: "text-lg font-light text-foreground",
									children: "Innovation"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-muted-foreground",
									children: "We continuously evolve our designs and techniques while honoring timeless aesthetic principles."
								})]
							})
						]
					})
				})
			]
		})]
	}) });
}
// src/pages/about/our-story.astro
var our_story_exports = /* @__PURE__ */ __exportAll({
	default: () => $$OurStory,
	file: () => $$file,
	url: () => $$url
});
var $$OurStory = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Our Story | LINEA",
		"description": "Discover the story behind LINEA — a journey of passion, craftsmanship, and timeless elegance in fine jewelry."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "OurStoryContent", OurStoryContent, {
		"client:idle": true,
		"client:component-hydration": "idle",
		"client:component-path": "/src/components/about/OurStoryContent.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/about/our-story.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/about/our-story.astro";
var $$url = "/about/our-story";
// \0virtual:astro:page:src/pages/about/our-story@_@astro
var page = () => our_story_exports;
export { page };

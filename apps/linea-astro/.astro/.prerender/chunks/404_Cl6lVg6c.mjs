import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { b as maybeRenderHead, u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { L as createComponent, t as $$Layout } from "./Layout_Cwp6gHWc.mjs";
// src/pages/404.astro
var _404_exports = /* @__PURE__ */ __exportAll({
	default: () => $$404,
	file: () => $$file,
	url: () => $$url
});
var $$404 = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Page Not Found | Linea",
		"description": "The page you were looking for could not be found."
	}, { "default": ($$result) => renderTemplate`${maybeRenderHead($$result)}<main class="pt-6 px-6"><div class="max-w-2xl mx-auto text-center py-24 lg:py-32"><p class="text-sm font-light text-muted-foreground mb-4">404</p><h1 class="text-3xl md:text-4xl font-light text-foreground mb-4">Page not found</h1><p class="text-sm font-light text-muted-foreground mb-10">The page you were looking for could not be found.</p><a href="/" class="inline-block border border-foreground px-8 py-3 text-sm font-light text-foreground hover:bg-foreground hover:text-background transition-colors duration-200">Return Home</a></div></main>` })}`;
}, "/src/pages/404.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/404.astro";
var $$url = "/404";
// \0virtual:astro:page:src/pages/404@_@astro
var page = () => _404_exports;
export { page };

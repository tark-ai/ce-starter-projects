import { M as IMAGEKIT_ENDPOINT, T as LineaLink } from "./Layout_Cwp6gHWc.mjs";
import { useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Image } from "@imagekit/react";
// ../../packages/linea-shared/src/about.tsx
function PageHeader({ title, subtitle }) {
	return /* @__PURE__ */ jsxs("header", {
		className: "pr-6 py-16 border-b border-border",
		children: [/* @__PURE__ */ jsx("h1", {
			className: "text-4xl md:text-5xl font-light text-foreground mb-4",
			children: title
		}), subtitle && /* @__PURE__ */ jsx("p", {
			className: "text-lg text-muted-foreground",
			children: subtitle
		})]
	});
}
function ContentSection({ title, children, className = "" }) {
	return /* @__PURE__ */ jsxs("section", {
		className: `pr-6 py-16 ${className}`,
		children: [title && /* @__PURE__ */ jsx("h2", {
			className: "text-3xl font-light text-foreground mb-8",
			children: title
		}), children]
	});
}
function ImageTextBlock({ image, imageAlt, title, content, imagePosition = "left" }) {
	return /* @__PURE__ */ jsxs("div", {
		className: `flex flex-col ${imagePosition === "right" ? "lg:flex-row-reverse" : "lg:flex-row"} gap-12 items-center`,
		children: [/* @__PURE__ */ jsx("div", {
			className: "flex-1",
			children: /* @__PURE__ */ jsx(Image, {
				urlEndpoint: IMAGEKIT_ENDPOINT,
				src: image.replace(IMAGEKIT_ENDPOINT, ""),
				alt: imageAlt,
				width: 1792,
				height: 1794,
				sizes: "(max-width: 1024px) calc(100vw - 48px), calc(50vw - 48px)",
				transformation: [{ quality: 80 }],
				className: "w-full aspect-square lg:aspect-auto lg:h-[800px] object-cover"
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex-1 space-y-6",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "text-2xl font-light text-foreground",
				children: title
			}), /* @__PURE__ */ jsx("p", {
				className: "text-muted-foreground leading-relaxed",
				children: content
			})]
		})]
	});
}
var stores = [
	{
		name: "LINEA Madison Avenue",
		address: "789 Madison Avenue, New York, NY 10065"
	},
	{
		name: "LINEA Beverly Hills",
		address: "456 Rodeo Drive, Beverly Hills, CA 90210"
	},
	{
		name: "LINEA SoHo",
		address: "123 Spring Street, New York, NY 10012"
	}
];
function StoreMap() {
	return /* @__PURE__ */ jsxs("div", {
		className: "w-full h-96 rounded-lg overflow-hidden border border-border bg-muted/10 relative",
		children: [/* @__PURE__ */ jsx("iframe", {
			src: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d12063.046788464958!2d-74.0059413!3d40.7489054!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2sus!4v1641234567890!5m2!1sen!2sus",
			width: "100%",
			height: "100%",
			style: { border: 0 },
			allowFullScreen: true,
			loading: "lazy",
			referrerPolicy: "no-referrer-when-downgrade",
			className: "w-full h-full",
			title: "Store locations map"
		}), /* @__PURE__ */ jsxs("div", {
			className: "absolute top-4 left-4 bg-background/90 backdrop-blur-sm rounded-lg p-4 max-w-xs",
			children: [/* @__PURE__ */ jsx("h4", {
				className: "text-sm font-medium text-foreground mb-3",
				children: "Our Locations"
			}), /* @__PURE__ */ jsx("div", {
				className: "space-y-2",
				children: stores.map((store) => /* @__PURE__ */ jsxs("div", {
					className: "text-xs",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 mb-1",
						children: [/* @__PURE__ */ jsx("div", { className: "w-2 h-2 bg-primary rounded-full flex-shrink-0" }), /* @__PURE__ */ jsx("span", {
							className: "font-medium text-foreground",
							children: store.name
						})]
					}), /* @__PURE__ */ jsx("p", {
						className: "text-muted-foreground ml-4",
						children: store.address
					})]
				}, store.name))
			})]
		})]
	});
}
var aboutPages = [
	{
		name: "Our Story",
		path: "/about/our-story"
	},
	{
		name: "Sustainability",
		path: "/about/sustainability"
	},
	{
		name: "Size Guide",
		path: "/about/size-guide"
	},
	{
		name: "Customer Care",
		path: "/about/customer-care"
	},
	{
		name: "Store Locator",
		path: "/about/store-locator"
	}
];
function AboutSidebar$1({ currentPath, LinkComponent }) {
	return /* @__PURE__ */ jsx("aside", {
		className: "hidden md:block w-64 sticky top-32 h-fit px-6",
		children: /* @__PURE__ */ jsxs("nav", {
			className: "space-y-1",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "text-lg font-light text-foreground mb-6",
				children: "About"
			}), aboutPages.map((page) => {
				const isActive = currentPath === page.path;
				return /* @__PURE__ */ jsx(LinkComponent, {
					route: { path: page.path },
					className: `block py-2 text-sm font-light transition-all ${isActive ? "text-primary underline decoration-2 underline-offset-4" : "text-muted-foreground hover:text-foreground hover:underline hover:decoration-1 hover:underline-offset-4"}`,
					children: page.name
				}, page.path);
			})]
		})
	});
}
// src/components/about/AboutSidebar.tsx
var AboutSidebar = () => {
	const [pathname, setPathname] = useState("");
	useEffect(() => {
		setPathname(window.location.pathname);
	}, []);
	return /* @__PURE__ */ jsx(AboutSidebar$1, {
		currentPath: pathname,
		LinkComponent: LineaLink
	});
};
export { StoreMap as a, PageHeader as i, ContentSection as n, ImageTextBlock as r, AboutSidebar as t };

import { n as __exportAll } from "./rolldown-runtime_nwr4M8im.mjs";
import { u as renderComponent, y as renderTemplate } from "./server_BeYBzFyj.mjs";
import { C as composeEventHandlers, L as createComponent, _ as useLayoutEffect2, b as createContextScope, g as createCollection2, l as useControllableState, m as Primitive, n as Providers, s as cn, t as $$Layout, u as Presence, x as useComposedRefs } from "./Layout_Cwp6gHWc.mjs";
import * as React from "react";
import { n as useId, t as Textarea } from "./textarea_C3IRtfBq.mjs";
import { jsx, jsxs } from "react/jsx-runtime";
import { t as useDirection } from "./dist_6chup7h-.mjs";
import { ChevronDown } from "lucide-react";
import { t as Button } from "./button_DvZlCnFY.mjs";
import { i as PageHeader, n as ContentSection, t as AboutSidebar } from "./PageHeader_asBeIAYe.mjs";
// ../../node_modules/.bun/@radix-ui+react-collapsible@1.2.4+18c623ec1ec5e4c2/node_modules/@radix-ui/react-collapsible/dist/index.mjs
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
var COLLAPSIBLE_NAME = "Collapsible";
var [createCollapsibleContext, createCollapsibleScope] = createContextScope(COLLAPSIBLE_NAME);
var [CollapsibleProvider, useCollapsibleContext] = createCollapsibleContext(COLLAPSIBLE_NAME);
var Collapsible = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name$1(function Collapsible2(props, forwardedRef) {
	const { __scopeCollapsible, open: openProp, defaultOpen, disabled, onOpenChange, ...collapsibleProps } = props;
	const [open, setOpen] = useControllableState({
		prop: openProp,
		defaultProp: defaultOpen ?? false,
		onChange: onOpenChange,
		caller: COLLAPSIBLE_NAME
	});
	return /* @__PURE__ */ jsx(CollapsibleProvider, {
		scope: __scopeCollapsible,
		disabled,
		contentId: useId(),
		open,
		onOpenToggle: React.useCallback(() => setOpen((prevOpen) => !prevOpen), [setOpen]),
		children: /* @__PURE__ */ jsx(Primitive.div, {
			"data-state": getState$1(open),
			"data-disabled": disabled ? "" : void 0,
			...collapsibleProps,
			ref: forwardedRef
		})
	});
}, "Collapsible"));
var TRIGGER_NAME$1 = "CollapsibleTrigger";
var CollapsibleTrigger = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name$1(function CollapsibleTrigger2(props, forwardedRef) {
	const { __scopeCollapsible, ...triggerProps } = props;
	const context = useCollapsibleContext(TRIGGER_NAME$1, __scopeCollapsible);
	return /* @__PURE__ */ jsx(Primitive.button, {
		type: "button",
		"aria-controls": context.open ? context.contentId : void 0,
		"aria-expanded": context.open || false,
		"data-state": getState$1(context.open),
		"data-disabled": context.disabled ? "" : void 0,
		disabled: context.disabled,
		...triggerProps,
		ref: forwardedRef,
		onClick: composeEventHandlers(props.onClick, context.onOpenToggle)
	});
}, "CollapsibleTrigger"));
var CONTENT_NAME$1 = "CollapsibleContent";
var CollapsibleContent = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name$1(function CollapsibleContent2(props, forwardedRef) {
	const { forceMount, ...contentProps } = props;
	const context = useCollapsibleContext(CONTENT_NAME$1, props.__scopeCollapsible);
	return /* @__PURE__ */ jsx(Presence, {
		present: forceMount || context.open,
		children: ({ present }) => /* @__PURE__ */ jsx(CollapsibleContentImpl, {
			...contentProps,
			ref: forwardedRef,
			present
		})
	});
}, "CollapsibleContent"));
var CollapsibleContentImpl = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name$1(function CollapsibleContentImpl2(props, forwardedRef) {
	const { __scopeCollapsible, present, children, ...contentProps } = props;
	const context = useCollapsibleContext(CONTENT_NAME$1, __scopeCollapsible);
	const [isPresent, setIsPresent] = React.useState(present);
	const ref = React.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, ref);
	const heightRef = React.useRef(0);
	const height = heightRef.current;
	const widthRef = React.useRef(0);
	const width = widthRef.current;
	const isOpen = context.open || isPresent;
	const isMountAnimationPreventedRef = React.useRef(isOpen);
	const originalStylesRef = React.useRef(void 0);
	React.useEffect(() => {
		const rAF = requestAnimationFrame(() => isMountAnimationPreventedRef.current = false);
		return () => cancelAnimationFrame(rAF);
	}, []);
	useLayoutEffect2(() => {
		const node = ref.current;
		if (node) {
			originalStylesRef.current = originalStylesRef.current || {
				transitionDuration: node.style.transitionDuration,
				animationName: node.style.animationName
			};
			node.style.transitionDuration = "0s";
			node.style.animationName = "none";
			const rect = node.getBoundingClientRect();
			heightRef.current = rect.height;
			widthRef.current = rect.width;
			if (!isMountAnimationPreventedRef.current) {
				node.style.transitionDuration = originalStylesRef.current.transitionDuration;
				node.style.animationName = originalStylesRef.current.animationName;
			}
			setIsPresent(present);
		}
	}, [context.open, present]);
	return /* @__PURE__ */ jsx(Primitive.div, {
		"data-state": getState$1(context.open),
		"data-disabled": context.disabled ? "" : void 0,
		id: context.contentId,
		hidden: !isOpen,
		...contentProps,
		ref: composedRefs,
		style: {
			[`--radix-collapsible-content-height`]: height ? `${height}px` : void 0,
			[`--radix-collapsible-content-width`]: width ? `${width}px` : void 0,
			...props.style
		},
		children: isOpen && children
	});
}, "CollapsibleContentImpl"));
function getState$1(open) {
	return open ? "open" : "closed";
}
__name$1(getState$1, "getState");
// ../../node_modules/.bun/@radix-ui+react-accordion@1.3.4+18c623ec1ec5e4c2/node_modules/@radix-ui/react-accordion/dist/index.mjs
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var AccordionType = {
	Single: "single",
	Multiple: "multiple"
};
var Orientation = {
	Vertical: "vertical",
	Horizontal: "horizontal"
};
var Direction = {
	LTR: "ltr",
	RTL: "rtl"
};
var ACCORDION_NAME = "Accordion";
var ACCORDION_KEYS = [
	"Home",
	"End",
	"ArrowDown",
	"ArrowUp",
	"ArrowLeft",
	"ArrowRight"
];
var [Collection, { useGetCollection, createCollectionScope }] = createCollection2(ACCORDION_NAME);
var [createAccordionContext, createAccordionScope] = createContextScope(ACCORDION_NAME, [createCollectionScope, createCollapsibleScope]);
var useCollapsibleScope = createCollapsibleScope();
var Accordion$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function Accordion2(props, forwardedRef) {
	const { type, ...accordionProps } = props;
	const singleProps = accordionProps;
	const multipleProps = accordionProps;
	return /* @__PURE__ */ jsx(Collection.Provider, {
		scope: props.__scopeAccordion,
		children: type === AccordionType.Multiple ? /* @__PURE__ */ jsx(AccordionImplMultiple, {
			...multipleProps,
			ref: forwardedRef
		}) : /* @__PURE__ */ jsx(AccordionImplSingle, {
			...singleProps,
			ref: forwardedRef
		})
	});
}, "Accordion"));
var [AccordionValueProvider, useAccordionValueContext] = createAccordionContext(ACCORDION_NAME);
var [AccordionCollapsibleProvider, useAccordionCollapsibleContext] = createAccordionContext(ACCORDION_NAME, { collapsible: false });
var AccordionImplSingle = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionImplSingle2(props, forwardedRef) {
	const { value: valueProp, defaultValue, onValueChange = /* @__PURE__ */ __name(() => {}, "onValueChange"), collapsible = false, ...accordionSingleProps } = props;
	const [value, setValue] = useControllableState({
		prop: valueProp,
		defaultProp: defaultValue ?? "",
		onChange: onValueChange,
		caller: ACCORDION_NAME
	});
	return /* @__PURE__ */ jsx(AccordionValueProvider, {
		scope: props.__scopeAccordion,
		value: React.useMemo(() => value ? [value] : [], [value]),
		onItemOpen: setValue,
		onItemClose: React.useCallback(() => collapsible && setValue(""), [collapsible, setValue]),
		children: /* @__PURE__ */ jsx(AccordionCollapsibleProvider, {
			scope: props.__scopeAccordion,
			collapsible,
			children: /* @__PURE__ */ jsx(AccordionImpl, {
				...accordionSingleProps,
				ref: forwardedRef
			})
		})
	});
}, "AccordionImplSingle"));
var AccordionImplMultiple = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionImplMultiple2(props, forwardedRef) {
	const { value: valueProp, defaultValue, onValueChange = /* @__PURE__ */ __name(() => {}, "onValueChange"), ...accordionMultipleProps } = props;
	const [value, setValue] = useControllableState({
		prop: valueProp,
		defaultProp: defaultValue ?? [],
		onChange: onValueChange,
		caller: ACCORDION_NAME
	});
	const handleItemOpen = React.useCallback((itemValue) => setValue((prevValue = []) => [...prevValue, itemValue]), [setValue]);
	const handleItemClose = React.useCallback((itemValue) => setValue((prevValue = []) => prevValue.filter((value2) => value2 !== itemValue)), [setValue]);
	return /* @__PURE__ */ jsx(AccordionValueProvider, {
		scope: props.__scopeAccordion,
		value,
		onItemOpen: handleItemOpen,
		onItemClose: handleItemClose,
		children: /* @__PURE__ */ jsx(AccordionCollapsibleProvider, {
			scope: props.__scopeAccordion,
			collapsible: true,
			children: /* @__PURE__ */ jsx(AccordionImpl, {
				...accordionMultipleProps,
				ref: forwardedRef
			})
		})
	});
}, "AccordionImplMultiple"));
var [AccordionImplProvider, useAccordionContext] = createAccordionContext(ACCORDION_NAME);
var AccordionImpl = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionImpl2(props, forwardedRef) {
	const { __scopeAccordion, disabled, dir, orientation = Orientation.Vertical, ...accordionProps } = props;
	const accordionRef = React.useRef(null);
	const composedRefs = useComposedRefs(accordionRef, forwardedRef);
	const getCollection = useGetCollection(__scopeAccordion);
	const isDirectionLTR = useDirection(dir) === Direction.LTR;
	const handleKeyDown = composeEventHandlers(props.onKeyDown, (event) => {
		if (!ACCORDION_KEYS.includes(event.key)) return;
		const collection = getCollection();
		const target = event.target;
		const triggerCollection = collection.filter(([, item]) => !item.element.disabled);
		const triggerIndex = triggerCollection.findIndex(([, item]) => item.element === target);
		const triggerCount = triggerCollection.size;
		if (triggerIndex === -1) return;
		event.preventDefault();
		let nextIndex = triggerIndex;
		const homeIndex = 0;
		const endIndex = triggerCount - 1;
		const moveNext = /* @__PURE__ */ __name(() => {
			nextIndex = triggerIndex + 1;
			if (nextIndex > endIndex) nextIndex = homeIndex;
		}, "moveNext");
		const movePrev = /* @__PURE__ */ __name(() => {
			nextIndex = triggerIndex - 1;
			if (nextIndex < homeIndex) nextIndex = endIndex;
		}, "movePrev");
		switch (event.key) {
			case "Home":
				nextIndex = homeIndex;
				break;
			case "End":
				nextIndex = endIndex;
				break;
			case "ArrowRight":
				if (orientation === Orientation.Horizontal) {
					if (isDirectionLTR) moveNext();
					else movePrev();
				}
				break;
			case "ArrowDown":
				if (orientation === Orientation.Vertical) moveNext();
				break;
			case "ArrowLeft":
				if (orientation === Orientation.Horizontal) {
					if (isDirectionLTR) movePrev();
					else moveNext();
				}
				break;
			case "ArrowUp": if (orientation === Orientation.Vertical) movePrev();
		}
		const clampedIndex = nextIndex % triggerCount;
		triggerCollection.at(clampedIndex)?.element.focus();
	});
	return /* @__PURE__ */ jsx(AccordionImplProvider, {
		scope: __scopeAccordion,
		disabled,
		direction: dir,
		orientation,
		children: /* @__PURE__ */ jsx(Collection.Slot, {
			scope: __scopeAccordion,
			children: /* @__PURE__ */ jsx(Primitive.div, {
				...accordionProps,
				"data-orientation": orientation,
				ref: composedRefs,
				onKeyDown: disabled ? void 0 : handleKeyDown
			})
		})
	});
}, "AccordionImpl"));
var ITEM_NAME = "AccordionItem";
var [AccordionItemProvider, useAccordionItemContext] = createAccordionContext(ITEM_NAME);
var AccordionItem$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionItem2(props, forwardedRef) {
	const { __scopeAccordion, value, ...accordionItemProps } = props;
	const accordionContext = useAccordionContext(ITEM_NAME, __scopeAccordion);
	const valueContext = useAccordionValueContext(ITEM_NAME, __scopeAccordion);
	const collapsibleScope = useCollapsibleScope(__scopeAccordion);
	const triggerId = useId();
	const open = value && valueContext.value.includes(value) || false;
	const disabled = accordionContext.disabled || props.disabled;
	return /* @__PURE__ */ jsx(AccordionItemProvider, {
		scope: __scopeAccordion,
		open,
		disabled,
		triggerId,
		children: /* @__PURE__ */ jsx(Collapsible, {
			"data-orientation": accordionContext.orientation,
			"data-state": getState(open),
			...collapsibleScope,
			...accordionItemProps,
			ref: forwardedRef,
			disabled,
			open,
			onOpenChange: (open2) => {
				if (open2) valueContext.onItemOpen(value);
				else valueContext.onItemClose(value);
			}
		})
	});
}, "AccordionItem"));
var HEADER_NAME = "AccordionHeader";
var AccordionHeader = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionHeader2(props, forwardedRef) {
	const { __scopeAccordion, ...headerProps } = props;
	const accordionContext = useAccordionContext(ACCORDION_NAME, __scopeAccordion);
	const itemContext = useAccordionItemContext(HEADER_NAME, __scopeAccordion);
	return /* @__PURE__ */ jsx(Primitive.h3, {
		"data-orientation": accordionContext.orientation,
		"data-state": getState(itemContext.open),
		"data-disabled": itemContext.disabled ? "" : void 0,
		...headerProps,
		ref: forwardedRef
	});
}, "AccordionHeader"));
var TRIGGER_NAME = "AccordionTrigger";
var AccordionTrigger$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionTrigger2(props, forwardedRef) {
	const { __scopeAccordion, ...triggerProps } = props;
	const accordionContext = useAccordionContext(ACCORDION_NAME, __scopeAccordion);
	const itemContext = useAccordionItemContext(TRIGGER_NAME, __scopeAccordion);
	const collapsibleContext = useAccordionCollapsibleContext(TRIGGER_NAME, __scopeAccordion);
	const collapsibleScope = useCollapsibleScope(__scopeAccordion);
	return /* @__PURE__ */ jsx(Collection.ItemSlot, {
		scope: __scopeAccordion,
		children: /* @__PURE__ */ jsx(CollapsibleTrigger, {
			"aria-disabled": itemContext.open && !collapsibleContext.collapsible || void 0,
			"data-orientation": accordionContext.orientation,
			id: itemContext.triggerId,
			...collapsibleScope,
			...triggerProps,
			ref: forwardedRef
		})
	});
}, "AccordionTrigger"));
var CONTENT_NAME = "AccordionContent";
var AccordionContent$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function AccordionContent2(props, forwardedRef) {
	const { __scopeAccordion, ...contentProps } = props;
	const accordionContext = useAccordionContext(ACCORDION_NAME, __scopeAccordion);
	const itemContext = useAccordionItemContext(CONTENT_NAME, __scopeAccordion);
	const collapsibleScope = useCollapsibleScope(__scopeAccordion);
	return /* @__PURE__ */ jsx(CollapsibleContent, {
		role: "region",
		"aria-labelledby": itemContext.triggerId,
		"data-orientation": accordionContext.orientation,
		...collapsibleScope,
		...contentProps,
		ref: forwardedRef,
		style: {
			"--radix-accordion-content-height": "var(--radix-collapsible-content-height)",
			"--radix-accordion-content-width": "var(--radix-collapsible-content-width)",
			...props.style
		}
	});
}, "AccordionContent"));
function getState(open) {
	return open ? "open" : "closed";
}
__name(getState, "getState");
// ../../packages/ui/src/components/ui/accordion.tsx
var Accordion = Accordion$1;
var AccordionItem = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(AccordionItem$1, {
	ref,
	className: cn("border-b", className),
	...props
}));
AccordionItem.displayName = "AccordionItem";
var AccordionTrigger = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionHeader, {
	className: "flex",
	children: /* @__PURE__ */ jsxs(AccordionTrigger$1, {
		ref,
		className: cn("flex flex-1 items-center justify-between py-4 font-medium transition-all hover:underline [&[data-state=open]>svg]:rotate-180", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4 shrink-0 transition-transform duration-200" })]
	})
}));
AccordionTrigger.displayName = AccordionTrigger$1.displayName;
var AccordionContent = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionContent$1, {
	ref,
	className: "overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
	...props,
	children: /* @__PURE__ */ jsx("div", {
		className: cn("pb-4 pt-0", className),
		children
	})
}));
AccordionContent.displayName = AccordionContent$1.displayName;
// ../../packages/ui/src/components/ui/input.tsx
var Input = React.forwardRef(({ className, type, ...props }, ref) => {
	return /* @__PURE__ */ jsx("input", {
		type,
		className: cn("flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm", className),
		ref,
		...props
	});
});
Input.displayName = "Input";
// src/components/about/CustomerCareContent.tsx
function CustomerCareContent() {
	return /* @__PURE__ */ jsx(Providers, { children: /* @__PURE__ */ jsxs("div", {
		className: "flex",
		children: [/* @__PURE__ */ jsx("div", {
			className: "hidden lg:block",
			children: /* @__PURE__ */ jsx(AboutSidebar, {})
		}), /* @__PURE__ */ jsxs("main", {
			className: "w-full lg:w-[70vw] lg:ml-auto px-6",
			children: [
				/* @__PURE__ */ jsx(PageHeader, {
					title: "Customer Care",
					subtitle: "We're here to help you with all your jewelry needs"
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Contact Information",
					children: /* @__PURE__ */ jsxs("div", {
						className: "grid md:grid-cols-3 gap-8",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-lg font-light text-foreground",
										children: "Phone"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-muted-foreground",
										children: "+1 (555) 123-4567"
									}),
									/* @__PURE__ */ jsxs("p", {
										className: "text-sm text-muted-foreground",
										children: [
											"Mon-Fri: 9AM-6PM EST",
											/* @__PURE__ */ jsx("br", {}),
											"Sat: 10AM-4PM EST"
										]
									})
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-lg font-light text-foreground",
										children: "Email"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-muted-foreground",
										children: "care@lineajewelry.com"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-muted-foreground",
										children: "Response within 24 hours"
									})
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-4",
								children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-lg font-light text-foreground",
										children: "Live Chat"
									}),
									/* @__PURE__ */ jsx(Button, {
										variant: "outline",
										className: "rounded-none",
										children: "Start Chat"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-muted-foreground",
										children: "Available during business hours"
									})
								]
							})
						]
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Frequently Asked Questions",
					children: /* @__PURE__ */ jsxs(Accordion, {
						type: "single",
						collapsible: true,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsxs(AccordionItem, {
								value: "shipping",
								className: "border border-border rounded-lg px-6",
								children: [/* @__PURE__ */ jsx(AccordionTrigger, {
									className: "text-left hover:no-underline",
									children: "What are your shipping options and timeframes?"
								}), /* @__PURE__ */ jsx(AccordionContent, {
									className: "text-muted-foreground",
									children: "We offer free standard shipping (3-5 business days) on orders over $500. Express shipping (1-2 business days) is available for $25. All orders are fully insured and require signature confirmation."
								})]
							}),
							/* @__PURE__ */ jsxs(AccordionItem, {
								value: "returns",
								className: "border border-border rounded-lg px-6",
								children: [/* @__PURE__ */ jsx(AccordionTrigger, {
									className: "text-left hover:no-underline",
									children: "What is your return and exchange policy?"
								}), /* @__PURE__ */ jsx(AccordionContent, {
									className: "text-muted-foreground",
									children: "We offer a 30-day return policy for unworn items in original condition. Custom and engraved pieces are final sale. Returns are free with our prepaid return label."
								})]
							}),
							/* @__PURE__ */ jsxs(AccordionItem, {
								value: "warranty",
								className: "border border-border rounded-lg px-6",
								children: [/* @__PURE__ */ jsx(AccordionTrigger, {
									className: "text-left hover:no-underline",
									children: "What warranty do you offer on your jewelry?"
								}), /* @__PURE__ */ jsx(AccordionContent, {
									className: "text-muted-foreground",
									children: "All LINEA jewelry comes with a lifetime warranty against manufacturing defects. This includes free repairs for normal wear and tear, stone tightening, and professional cleaning."
								})]
							}),
							/* @__PURE__ */ jsxs(AccordionItem, {
								value: "sizing",
								className: "border border-border rounded-lg px-6",
								children: [/* @__PURE__ */ jsx(AccordionTrigger, {
									className: "text-left hover:no-underline",
									children: "Can I resize my jewelry after purchase?"
								}), /* @__PURE__ */ jsx(AccordionContent, {
									className: "text-muted-foreground",
									children: "Yes, we offer free ring resizing within 60 days of purchase (up to 2 sizes). Additional resizing is available for a service fee. Some designs cannot be resized due to their construction."
								})]
							}),
							/* @__PURE__ */ jsxs(AccordionItem, {
								value: "care",
								className: "border border-border rounded-lg px-6",
								children: [/* @__PURE__ */ jsx(AccordionTrigger, {
									className: "text-left hover:no-underline",
									children: "How should I care for my LINEA jewelry?"
								}), /* @__PURE__ */ jsx(AccordionContent, {
									className: "text-muted-foreground",
									children: "Store pieces separately in soft pouches, avoid contact with chemicals and cosmetics, and clean gently with a soft cloth. We recommend professional cleaning every 6-12 months."
								})]
							}),
							/* @__PURE__ */ jsxs(AccordionItem, {
								value: "authentication",
								className: "border border-border rounded-lg px-6",
								children: [/* @__PURE__ */ jsx(AccordionTrigger, {
									className: "text-left hover:no-underline",
									children: "How can I verify the authenticity of my jewelry?"
								}), /* @__PURE__ */ jsx(AccordionContent, {
									className: "text-muted-foreground",
									children: "Every LINEA piece comes with a certificate of authenticity and is hallmarked. You can verify authenticity on our website using your unique piece number or contact our customer care team."
								})]
							})
						]
					})
				}),
				/* @__PURE__ */ jsx(ContentSection, {
					title: "Contact Form",
					children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("form", {
						className: "space-y-6",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "grid md:grid-cols-2 gap-6",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "first-name",
										className: "text-sm font-light text-foreground",
										children: "First Name"
									}), /* @__PURE__ */ jsx(Input, {
										id: "first-name",
										className: "rounded-none",
										placeholder: "Enter your first name"
									})]
								}), /* @__PURE__ */ jsxs("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "last-name",
										className: "text-sm font-light text-foreground",
										children: "Last Name"
									}), /* @__PURE__ */ jsx(Input, {
										id: "last-name",
										className: "rounded-none",
										placeholder: "Enter your last name"
									})]
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "email",
									className: "text-sm font-light text-foreground",
									children: "Email"
								}), /* @__PURE__ */ jsx(Input, {
									id: "email",
									type: "email",
									className: "rounded-none",
									placeholder: "Enter your email"
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "order-number",
									className: "text-sm font-light text-foreground",
									children: "Order Number (Optional)"
								}), /* @__PURE__ */ jsx(Input, {
									id: "order-number",
									className: "rounded-none",
									placeholder: "Enter your order number if applicable"
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "inquiry",
									className: "text-sm font-light text-foreground",
									children: "How can we help you?"
								}), /* @__PURE__ */ jsx(Textarea, {
									id: "inquiry",
									className: "rounded-none min-h-[120px]",
									placeholder: "Please describe your inquiry in detail"
								})]
							}),
							/* @__PURE__ */ jsx(Button, {
								type: "submit",
								className: "w-full rounded-none",
								children: "Send Message"
							})
						]
					}) })
				})
			]
		})]
	}) });
}
// src/pages/about/customer-care.astro
var customer_care_exports = /* @__PURE__ */ __exportAll({
	default: () => $$CustomerCare,
	file: () => $$file,
	url: () => $$url
});
var $$CustomerCare = createComponent(($$result, $$props, $$slots) => {
	return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {
		"title": "Customer Care | LINEA",
		"description": "Get help with orders, shipping, returns, and more. LINEA's customer care team is here to assist you."
	}, { "default": ($$result) => renderTemplate`${renderComponent($$result, "CustomerCareContent", CustomerCareContent, {
		"client:idle": true,
		"client:component-hydration": "idle",
		"client:component-path": "/src/components/about/CustomerCareContent.tsx",
		"client:component-export": "default"
	})}` })}`;
}, "/src/pages/about/customer-care.astro", void 0);
var $$file = "/Users/saransh/ce-starter-projects/apps/linea-astro/src/pages/about/customer-care.astro";
var $$url = "/about/customer-care";
// \0virtual:astro:page:src/pages/about/customer-care@_@astro
var page = () => customer_care_exports;
export { page };

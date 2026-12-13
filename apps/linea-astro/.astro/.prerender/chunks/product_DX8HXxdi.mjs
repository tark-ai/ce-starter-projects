import { C as composeEventHandlers, F as formatPrice, S as hideOthers, _ as useLayoutEffect2, a as FocusScopeBranchProvider, b as createContextScope, d as Portal, f as DismissableLayer, i as FocusScope, j as StorefrontImage, l as useControllableState, m as Primitive, o as useFocusScopeBranchRegistry, p as useDismissableLayerSurface, s as cn, u as Presence, v as Slot$1, x as useComposedRefs, y as createSlot } from "./Layout_Cwp6gHWc.mjs";
import { n as useId, t as Textarea } from "./textarea_C3IRtfBq.mjs";
import { t as Button } from "./button_DvZlCnFY.mjs";
import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, ChevronRight, ChevronUp, Heart, Minus, MoreHorizontal, Plus, X } from "lucide-react";
import { useCheckout } from "@commercengine/checkout/react";
// ../../packages/ui/src/components/ui/breadcrumb.tsx
var Breadcrumb = React.forwardRef(({ ...props }, ref) => /* @__PURE__ */ jsx("nav", {
	ref,
	"aria-label": "breadcrumb",
	...props
}));
Breadcrumb.displayName = "Breadcrumb";
var BreadcrumbList = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("ol", {
	ref,
	className: cn("flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5", className),
	...props
}));
BreadcrumbList.displayName = "BreadcrumbList";
var BreadcrumbItem = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("li", {
	ref,
	className: cn("inline-flex items-center gap-1.5", className),
	...props
}));
BreadcrumbItem.displayName = "BreadcrumbItem";
var BreadcrumbLink = React.forwardRef(({ asChild, className, ...props }, ref) => {
	return /* @__PURE__ */ jsx(asChild ? Slot$1 : "a", {
		ref,
		className: cn("transition-colors hover:text-foreground", className),
		...props
	});
});
BreadcrumbLink.displayName = "BreadcrumbLink";
var BreadcrumbPage = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("span", {
	ref,
	"aria-current": "page",
	className: cn("font-normal text-foreground", className),
	...props
}));
BreadcrumbPage.displayName = "BreadcrumbPage";
var BreadcrumbSeparator = ({ children, className, ...props }) => /* @__PURE__ */ jsx("li", {
	role: "presentation",
	"aria-hidden": "true",
	className: cn("[&>svg]:size-3.5", className),
	...props,
	children: children ?? /* @__PURE__ */ jsx(ChevronRight, {})
});
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";
var BreadcrumbEllipsis = ({ className, ...props }) => /* @__PURE__ */ jsxs("span", {
	role: "presentation",
	"aria-hidden": "true",
	className: cn("flex h-9 w-9 items-center justify-center", className),
	...props,
	children: [/* @__PURE__ */ jsx(MoreHorizontal, { className: "h-4 w-4" }), /* @__PURE__ */ jsx("span", {
		className: "sr-only",
		children: "More"
	})]
});
BreadcrumbEllipsis.displayName = "BreadcrumbElipssis";
// ../../packages/ui/src/components/ui/card.tsx
var Card = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("rounded-lg border bg-card text-card-foreground shadow-sm", className),
	...props
}));
Card.displayName = "Card";
var CardHeader = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("flex flex-col space-y-1.5 p-6", className),
	...props
}));
CardHeader.displayName = "CardHeader";
var CardTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("h3", {
	ref,
	className: cn("text-2xl font-semibold leading-none tracking-tight", className),
	...props
}));
CardTitle.displayName = "CardTitle";
var CardDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
CardDescription.displayName = "CardDescription";
var CardContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("p-6 pt-0", className),
	...props
}));
CardContent.displayName = "CardContent";
var CardFooter = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: cn("flex items-center p-6 pt-0", className),
	...props
}));
CardFooter.displayName = "CardFooter";
// ../../node_modules/.bun/@radix-ui+react-focus-guards@1.2.2+adfdc4fce95a09e5/node_modules/@radix-ui/react-focus-guards/dist/index.mjs
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
var count = 0;
var guards = null;
function FocusGuards(props) {
	useFocusGuards();
	return props.children;
}
__name$1(FocusGuards, "FocusGuards");
function useFocusGuards() {
	React.useEffect(() => {
		if (!guards) guards = {
			start: createFocusGuard(),
			end: createFocusGuard()
		};
		const { start, end } = guards;
		if (document.body.firstElementChild !== start) document.body.insertAdjacentElement("afterbegin", start);
		if (document.body.lastElementChild !== end) document.body.insertAdjacentElement("beforeend", end);
		count++;
		return () => {
			if (count === 1) {
				guards?.start.remove();
				guards?.end.remove();
				guards = null;
			}
			count = Math.max(0, count - 1);
		};
	}, []);
}
__name$1(useFocusGuards, "useFocusGuards");
function createFocusGuard() {
	const element = document.createElement("span");
	element.setAttribute("data-radix-focus-guard", "");
	element.tabIndex = 0;
	element.style.outline = "none";
	element.style.opacity = "0";
	element.style.position = "fixed";
	element.style.pointerEvents = "none";
	return element;
}
__name$1(createFocusGuard, "createFocusGuard");
// ../../node_modules/.bun/tslib@2.9.1/node_modules/tslib/tslib.es6.mjs
var __assign = function() {
	__assign = Object.assign || function __assign(t) {
		for (var s, i = 1, n = arguments.length; i < n; i++) {
			s = arguments[i];
			for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
		}
		return t;
	};
	return __assign.apply(this, arguments);
};
function __rest(s, e) {
	var t = {};
	for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
	if (s != null && typeof Object.getOwnPropertySymbols === "function") {
		for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i])) t[p[i]] = s[p[i]];
	}
	return t;
}
function __spreadArray(to, from, pack) {
	if (pack || arguments.length === 2) {
		for (var i = 0, l = from.length, ar; i < l; i++) if (ar || !(i in from)) {
			if (!ar) ar = Array.prototype.slice.call(from, 0, i);
			ar[i] = from[i];
		}
	}
	return to.concat(ar || Array.prototype.slice.call(from));
}
// ../../node_modules/.bun/react-remove-scroll-bar@2.3.9+adfdc4fce95a09e5/node_modules/react-remove-scroll-bar/dist/es2015/constants.js
var zeroRightClassName = "right-scroll-bar-position";
var fullWidthClassName = "width-before-scroll-bar";
var noScrollbarsClassName = "with-scroll-bars-hidden";
/**
* Name of a CSS variable containing the amount of "hidden" scrollbar
* ! might be undefined ! use will fallback!
*/
var removedBarSizeVariable = "--removed-body-scroll-bar-size";
// ../../node_modules/.bun/use-callback-ref@1.3.3+adfdc4fce95a09e5/node_modules/use-callback-ref/dist/es2015/assignRef.js
/**
* Assigns a value for a given ref, no matter of the ref format
* @param {RefObject} ref - a callback function or ref object
* @param value - a new value
*
* @see https://github.com/theKashey/use-callback-ref#assignref
* @example
* const refObject = useRef();
* const refFn = (ref) => {....}
*
* assignRef(refObject, "refValue");
* assignRef(refFn, "refValue");
*/
function assignRef(ref, value) {
	if (typeof ref === "function") ref(value);
	else if (ref) ref.current = value;
	return ref;
}
// ../../node_modules/.bun/use-callback-ref@1.3.3+adfdc4fce95a09e5/node_modules/use-callback-ref/dist/es2015/useRef.js
/**
* creates a MutableRef with ref change callback
* @param initialValue - initial ref value
* @param {Function} callback - a callback to run when value changes
*
* @example
* const ref = useCallbackRef(0, (newValue, oldValue) => console.log(oldValue, '->', newValue);
* ref.current = 1;
* // prints 0 -> 1
*
* @see https://reactjs.org/docs/hooks-reference.html#useref
* @see https://github.com/theKashey/use-callback-ref#usecallbackref---to-replace-reactuseref
* @returns {MutableRefObject}
*/
function useCallbackRef(initialValue, callback) {
	var ref = useState(function() {
		return {
			value: initialValue,
			callback,
			facade: {
				get current() {
					return ref.value;
				},
				set current(value) {
					var last = ref.value;
					if (last !== value) {
						ref.value = value;
						ref.callback(value, last);
					}
				}
			}
		};
	})[0];
	ref.callback = callback;
	return ref.facade;
}
// ../../node_modules/.bun/use-callback-ref@1.3.3+adfdc4fce95a09e5/node_modules/use-callback-ref/dist/es2015/useMergeRef.js
var useIsomorphicLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
var currentValues = /* @__PURE__ */ new WeakMap();
/**
* Merges two or more refs together providing a single interface to set their value
* @param {RefObject|Ref} refs
* @returns {MutableRefObject} - a new ref, which translates all changes to {refs}
*
* @see {@link mergeRefs} a version without buit-in memoization
* @see https://github.com/theKashey/use-callback-ref#usemergerefs
* @example
* const Component = React.forwardRef((props, ref) => {
*   const ownRef = useRef();
*   const domRef = useMergeRefs([ref, ownRef]); // 👈 merge together
*   return <div ref={domRef}>...</div>
* }
*/
function useMergeRefs(refs, defaultValue) {
	var callbackRef = useCallbackRef(defaultValue || null, function(newValue) {
		return refs.forEach(function(ref) {
			return assignRef(ref, newValue);
		});
	});
	useIsomorphicLayoutEffect(function() {
		var oldValue = currentValues.get(callbackRef);
		if (oldValue) {
			var prevRefs_1 = new Set(oldValue);
			var nextRefs_1 = new Set(refs);
			var current_1 = callbackRef.current;
			prevRefs_1.forEach(function(ref) {
				if (!nextRefs_1.has(ref)) assignRef(ref, null);
			});
			nextRefs_1.forEach(function(ref) {
				if (!prevRefs_1.has(ref)) assignRef(ref, current_1);
			});
		}
		currentValues.set(callbackRef, refs);
	}, [refs]);
	return callbackRef;
}
// ../../node_modules/.bun/use-sidecar@1.1.3+adfdc4fce95a09e5/node_modules/use-sidecar/dist/es2015/medium.js
function ItoI(a) {
	return a;
}
function innerCreateMedium(defaults, middleware) {
	if (middleware === void 0) middleware = ItoI;
	var buffer = [];
	var assigned = false;
	return {
		read: function() {
			if (assigned) throw new Error("Sidecar: could not `read` from an `assigned` medium. `read` could be used only with `useMedium`.");
			if (buffer.length) return buffer[buffer.length - 1];
			return defaults;
		},
		useMedium: function(data) {
			var item = middleware(data, assigned);
			buffer.push(item);
			return function() {
				buffer = buffer.filter(function(x) {
					return x !== item;
				});
			};
		},
		assignSyncMedium: function(cb) {
			assigned = true;
			while (buffer.length) {
				var cbs = buffer;
				buffer = [];
				cbs.forEach(cb);
			}
			buffer = {
				push: function(x) {
					return cb(x);
				},
				filter: function() {
					return buffer;
				}
			};
		},
		assignMedium: function(cb) {
			assigned = true;
			var pendingQueue = [];
			if (buffer.length) {
				var cbs = buffer;
				buffer = [];
				cbs.forEach(cb);
				pendingQueue = buffer;
			}
			var executeQueue = function() {
				var cbs = pendingQueue;
				pendingQueue = [];
				cbs.forEach(cb);
			};
			var cycle = function() {
				return Promise.resolve().then(executeQueue);
			};
			cycle();
			buffer = {
				push: function(x) {
					pendingQueue.push(x);
					cycle();
				},
				filter: function(filter) {
					pendingQueue = pendingQueue.filter(filter);
					return buffer;
				}
			};
		}
	};
}
function createSidecarMedium(options) {
	if (options === void 0) options = {};
	var medium = innerCreateMedium(null);
	medium.options = __assign({
		async: true,
		ssr: false
	}, options);
	return medium;
}
// ../../node_modules/.bun/use-sidecar@1.1.3+adfdc4fce95a09e5/node_modules/use-sidecar/dist/es2015/exports.js
var SideCar = function(_a) {
	var sideCar = _a.sideCar, rest = __rest(_a, ["sideCar"]);
	if (!sideCar) throw new Error("Sidecar: please provide `sideCar` property to import the right car");
	var Target = sideCar.read();
	if (!Target) throw new Error("Sidecar medium not found");
	return React.createElement(Target, __assign({}, rest));
};
SideCar.isSideCarExport = true;
function exportSidecar(medium, exported) {
	medium.useMedium(exported);
	return SideCar;
}
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/medium.js
var effectCar = createSidecarMedium();
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/UI.js
var nothing = function() {};
/**
* Removes scrollbar from the page and contain the scroll within the Lock
*/
var RemoveScroll = React.forwardRef(function(props, parentRef) {
	var ref = React.useRef(null);
	var _a = React.useState({
		onScrollCapture: nothing,
		onWheelCapture: nothing,
		onTouchMoveCapture: nothing
	}), callbacks = _a[0], setCallbacks = _a[1];
	var forwardProps = props.forwardProps, children = props.children, className = props.className, removeScrollBar = props.removeScrollBar, enabled = props.enabled, shards = props.shards, sideCar = props.sideCar, noRelative = props.noRelative, noIsolation = props.noIsolation, inert = props.inert, allowPinchZoom = props.allowPinchZoom, _b = props.as, Container = _b === void 0 ? "div" : _b, gapMode = props.gapMode, rest = __rest(props, [
		"forwardProps",
		"children",
		"className",
		"removeScrollBar",
		"enabled",
		"shards",
		"sideCar",
		"noRelative",
		"noIsolation",
		"inert",
		"allowPinchZoom",
		"as",
		"gapMode"
	]);
	var SideCar = sideCar;
	var containerRef = useMergeRefs([ref, parentRef]);
	var containerProps = __assign(__assign({}, rest), callbacks);
	return React.createElement(React.Fragment, null, enabled && React.createElement(SideCar, {
		sideCar: effectCar,
		removeScrollBar,
		shards,
		noRelative,
		noIsolation,
		inert,
		setCallbacks,
		allowPinchZoom: !!allowPinchZoom,
		lockRef: ref,
		gapMode
	}), forwardProps ? React.cloneElement(React.Children.only(children), __assign(__assign({}, containerProps), { ref: containerRef })) : React.createElement(Container, __assign({}, containerProps, {
		className,
		ref: containerRef
	}), children));
});
RemoveScroll.defaultProps = {
	enabled: true,
	removeScrollBar: true,
	inert: false
};
RemoveScroll.classNames = {
	fullWidth: fullWidthClassName,
	zeroRight: zeroRightClassName
};
var getNonce = function() {
	if (typeof __webpack_nonce__ !== "undefined") return __webpack_nonce__;
};
// ../../node_modules/.bun/react-style-singleton@2.2.3+adfdc4fce95a09e5/node_modules/react-style-singleton/dist/es2015/singleton.js
function makeStyleTag() {
	if (!document) return null;
	var tag = document.createElement("style");
	tag.type = "text/css";
	var nonce = getNonce();
	if (nonce) tag.setAttribute("nonce", nonce);
	return tag;
}
function injectStyles(tag, css) {
	if (tag.styleSheet) tag.styleSheet.cssText = css;
	else tag.appendChild(document.createTextNode(css));
}
function insertStyleTag(tag) {
	(document.head || document.getElementsByTagName("head")[0]).appendChild(tag);
}
var stylesheetSingleton = function() {
	var counter = 0;
	var stylesheet = null;
	return {
		add: function(style) {
			if (counter == 0) {
				if (stylesheet = makeStyleTag()) {
					injectStyles(stylesheet, style);
					insertStyleTag(stylesheet);
				}
			}
			counter++;
		},
		remove: function() {
			counter--;
			if (!counter && stylesheet) {
				stylesheet.parentNode && stylesheet.parentNode.removeChild(stylesheet);
				stylesheet = null;
			}
		}
	};
};
// ../../node_modules/.bun/react-style-singleton@2.2.3+adfdc4fce95a09e5/node_modules/react-style-singleton/dist/es2015/hook.js
/**
* creates a hook to control style singleton
* @see {@link styleSingleton} for a safer component version
* @example
* ```tsx
* const useStyle = styleHookSingleton();
* ///
* useStyle('body { overflow: hidden}');
*/
var styleHookSingleton = function() {
	var sheet = stylesheetSingleton();
	return function(styles, isDynamic) {
		React.useEffect(function() {
			sheet.add(styles);
			return function() {
				sheet.remove();
			};
		}, [styles && isDynamic]);
	};
};
// ../../node_modules/.bun/react-style-singleton@2.2.3+adfdc4fce95a09e5/node_modules/react-style-singleton/dist/es2015/component.js
/**
* create a Component to add styles on demand
* - styles are added when first instance is mounted
* - styles are removed when the last instance is unmounted
* - changing styles in runtime does nothing unless dynamic is set. But with multiple components that can lead to the undefined behavior
*/
var styleSingleton = function() {
	var useStyle = styleHookSingleton();
	var Sheet = function(_a) {
		useStyle(_a.styles, _a.dynamic);
		return null;
	};
	return Sheet;
};
// ../../node_modules/.bun/react-remove-scroll-bar@2.3.9+adfdc4fce95a09e5/node_modules/react-remove-scroll-bar/dist/es2015/utils.js
var zeroGap = {
	left: 0,
	top: 0,
	right: 0,
	gap: 0
};
var parse = function(x) {
	return parseInt(x || "", 10) || 0;
};
var getOffset = function(gapMode) {
	var cs = window.getComputedStyle(document.body);
	var left = cs[gapMode === "padding" ? "paddingLeft" : "marginLeft"];
	var top = cs[gapMode === "padding" ? "paddingTop" : "marginTop"];
	var right = cs[gapMode === "padding" ? "paddingRight" : "marginRight"];
	return [
		parse(left),
		parse(top),
		parse(right)
	];
};
var getGapWidth = function(gapMode) {
	if (gapMode === void 0) gapMode = "margin";
	if (typeof window === "undefined") return zeroGap;
	var offsets = getOffset(gapMode);
	var documentWidth = document.documentElement.clientWidth;
	var windowWidth = window.innerWidth;
	return {
		left: offsets[0],
		top: offsets[1],
		right: offsets[2],
		gap: Math.max(0, windowWidth - documentWidth + offsets[2] - offsets[0])
	};
};
// ../../node_modules/.bun/react-remove-scroll-bar@2.3.9+adfdc4fce95a09e5/node_modules/react-remove-scroll-bar/dist/es2015/component.js
var Style = styleSingleton();
var lockAttribute = "data-scroll-locked";
var getStyles = function(_a, allowRelative, gapMode, important) {
	var left = _a.left, top = _a.top, right = _a.right, gap = _a.gap;
	if (gapMode === void 0) gapMode = "margin";
	return "\n  .".concat(noScrollbarsClassName, " {\n   overflow: hidden ").concat(important, ";\n   padding-right: ").concat(gap, "px ").concat(important, ";\n  }\n  body[").concat(lockAttribute, "] {\n    overflow: hidden ").concat(important, ";\n    overscroll-behavior: contain;\n    ").concat([
		allowRelative && "position: relative ".concat(important, ";"),
		gapMode === "margin" && "\n    padding-left: ".concat(left, "px;\n    padding-top: ").concat(top, "px;\n    padding-right: ").concat(right, "px;\n    margin-left:0;\n    margin-top:0;\n    margin-right: ").concat(gap, "px ").concat(important, ";\n    "),
		gapMode === "padding" && "padding-right: ".concat(gap, "px ").concat(important, ";")
	].filter(Boolean).join(""), "\n  }\n  \n  .").concat(zeroRightClassName, " {\n    right: ").concat(gap, "px ").concat(important, ";\n  }\n  \n  .").concat(fullWidthClassName, " {\n    margin-right: ").concat(gap, "px ").concat(important, ";\n  }\n  \n  .").concat(zeroRightClassName, " .").concat(zeroRightClassName, " {\n    right: 0 ").concat(important, ";\n  }\n  \n  .").concat(fullWidthClassName, " .").concat(fullWidthClassName, " {\n    margin-right: 0 ").concat(important, ";\n  }\n  \n  body[").concat(lockAttribute, "] {\n    ").concat(removedBarSizeVariable, ": ").concat(gap, "px;\n  }\n");
};
var getCurrentUseCounter = function() {
	var counter = parseInt(document.body.getAttribute("data-scroll-locked") || "0", 10);
	return isFinite(counter) ? counter : 0;
};
var useLockAttribute = function() {
	React.useEffect(function() {
		document.body.setAttribute(lockAttribute, (getCurrentUseCounter() + 1).toString());
		return function() {
			var newCounter = getCurrentUseCounter() - 1;
			if (newCounter <= 0) document.body.removeAttribute(lockAttribute);
			else document.body.setAttribute(lockAttribute, newCounter.toString());
		};
	}, []);
};
/**
* Removes page scrollbar and blocks page scroll when mounted
*/
var RemoveScrollBar = function(_a) {
	var noRelative = _a.noRelative, noImportant = _a.noImportant, _b = _a.gapMode, gapMode = _b === void 0 ? "margin" : _b;
	useLockAttribute();
	var gap = React.useMemo(function() {
		return getGapWidth(gapMode);
	}, [gapMode]);
	return React.createElement(Style, { styles: getStyles(gap, !noRelative, gapMode, !noImportant ? "!important" : "") });
};
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/aggresiveCapture.js
var passiveSupported = false;
if (typeof window !== "undefined") try {
	var options = Object.defineProperty({}, "passive", { get: function() {
		passiveSupported = true;
		return true;
	} });
	window.addEventListener("test", options, options);
	window.removeEventListener("test", options, options);
} catch (err) {
	passiveSupported = false;
}
var nonPassive = passiveSupported ? { passive: false } : false;
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/handleScroll.js
var alwaysContainsScroll = function(node) {
	return node.tagName === "TEXTAREA";
};
var elementCanBeScrolled = function(node, overflow) {
	if (!(node instanceof Element)) return false;
	var styles = window.getComputedStyle(node);
	return styles[overflow] !== "hidden" && !(styles.overflowY === styles.overflowX && !alwaysContainsScroll(node) && styles[overflow] === "visible");
};
var elementCouldBeVScrolled = function(node) {
	return elementCanBeScrolled(node, "overflowY");
};
var elementCouldBeHScrolled = function(node) {
	return elementCanBeScrolled(node, "overflowX");
};
var locationCouldBeScrolled = function(axis, node) {
	var ownerDocument = node.ownerDocument;
	var current = node;
	do {
		if (typeof ShadowRoot !== "undefined" && current instanceof ShadowRoot) current = current.host;
		if (elementCouldBeScrolled(axis, current)) {
			var _a = getScrollVariables(axis, current);
			if (_a[1] > _a[2]) return true;
		}
		current = current.parentNode;
	} while (current && current !== ownerDocument.body);
	return false;
};
var getVScrollVariables = function(_a) {
	return [
		_a.scrollTop,
		_a.scrollHeight,
		_a.clientHeight
	];
};
var getHScrollVariables = function(_a) {
	return [
		_a.scrollLeft,
		_a.scrollWidth,
		_a.clientWidth
	];
};
var elementCouldBeScrolled = function(axis, node) {
	return axis === "v" ? elementCouldBeVScrolled(node) : elementCouldBeHScrolled(node);
};
var getScrollVariables = function(axis, node) {
	return axis === "v" ? getVScrollVariables(node) : getHScrollVariables(node);
};
var getDirectionFactor = function(axis, direction) {
	/**
	* If the element's direction is rtl (right-to-left), then scrollLeft is 0 when the scrollbar is at its rightmost position,
	* and then increasingly negative as you scroll towards the end of the content.
	* @see https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollLeft
	*/
	return axis === "h" && direction === "rtl" ? -1 : 1;
};
var handleScroll = function(axis, endTarget, event, sourceDelta, noOverscroll) {
	var directionFactor = getDirectionFactor(axis, window.getComputedStyle(endTarget).direction);
	var delta = directionFactor * sourceDelta;
	var target = event.target;
	var targetInLock = endTarget.contains(target);
	var shouldCancelScroll = false;
	var isDeltaPositive = delta > 0;
	var availableScroll = 0;
	var availableScrollTop = 0;
	do {
		if (!target) break;
		var _a = getScrollVariables(axis, target), position = _a[0];
		var elementScroll = _a[1] - _a[2] - directionFactor * position;
		if (position || elementScroll) {
			if (elementCouldBeScrolled(axis, target)) {
				availableScroll += elementScroll;
				availableScrollTop += position;
			}
		}
		var parent_1 = target.parentNode;
		target = parent_1 && parent_1.nodeType === Node.DOCUMENT_FRAGMENT_NODE ? parent_1.host : parent_1;
	} while (!targetInLock && target !== document.body || targetInLock && (endTarget.contains(target) || endTarget === target));
	if (isDeltaPositive && (noOverscroll && Math.abs(availableScroll) < 1 || !noOverscroll && delta > availableScroll)) shouldCancelScroll = true;
	else if (!isDeltaPositive && (noOverscroll && Math.abs(availableScrollTop) < 1 || !noOverscroll && -delta > availableScrollTop)) shouldCancelScroll = true;
	return shouldCancelScroll;
};
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/SideEffect.js
var getTouchXY = function(event) {
	return "changedTouches" in event ? [event.changedTouches[0].clientX, event.changedTouches[0].clientY] : [0, 0];
};
var getDeltaXY = function(event) {
	return [event.deltaX, event.deltaY];
};
var extractRef = function(ref) {
	return ref && "current" in ref ? ref.current : ref;
};
var deltaCompare = function(x, y) {
	return x[0] === y[0] && x[1] === y[1];
};
var generateStyle = function(id) {
	return "\n  .block-interactivity-".concat(id, " {pointer-events: none;}\n  .allow-interactivity-").concat(id, " {pointer-events: all;}\n");
};
var idCounter = 0;
var lockStack = [];
function RemoveScrollSideCar(props) {
	var shouldPreventQueue = React.useRef([]);
	var touchStartRef = React.useRef([0, 0]);
	var activeAxis = React.useRef();
	var id = React.useState(idCounter++)[0];
	var Style = React.useState(styleSingleton)[0];
	var lastProps = React.useRef(props);
	React.useEffect(function() {
		lastProps.current = props;
	}, [props]);
	React.useEffect(function() {
		if (props.inert) {
			document.body.classList.add("block-interactivity-".concat(id));
			var allow_1 = __spreadArray([props.lockRef.current], (props.shards || []).map(extractRef), true).filter(Boolean);
			allow_1.forEach(function(el) {
				return el.classList.add("allow-interactivity-".concat(id));
			});
			return function() {
				document.body.classList.remove("block-interactivity-".concat(id));
				allow_1.forEach(function(el) {
					return el.classList.remove("allow-interactivity-".concat(id));
				});
			};
		}
	}, [
		props.inert,
		props.lockRef.current,
		props.shards
	]);
	var shouldCancelEvent = React.useCallback(function(event, parent) {
		if ("touches" in event && event.touches.length === 2 || event.type === "wheel" && event.ctrlKey) return !lastProps.current.allowPinchZoom;
		var touch = getTouchXY(event);
		var touchStart = touchStartRef.current;
		var deltaX = "deltaX" in event ? event.deltaX : touchStart[0] - touch[0];
		var deltaY = "deltaY" in event ? event.deltaY : touchStart[1] - touch[1];
		var currentAxis;
		var target = event.target;
		var moveDirection = Math.abs(deltaX) > Math.abs(deltaY) ? "h" : "v";
		if ("touches" in event && moveDirection === "h" && target.type === "range") return false;
		var selection = window.getSelection();
		var anchorNode = selection && selection.anchorNode;
		if (anchorNode ? anchorNode === target || anchorNode.contains(target) : false) return false;
		var canBeScrolledInMainDirection = locationCouldBeScrolled(moveDirection, target);
		if (!canBeScrolledInMainDirection) return true;
		if (canBeScrolledInMainDirection) currentAxis = moveDirection;
		else {
			currentAxis = moveDirection === "v" ? "h" : "v";
			canBeScrolledInMainDirection = locationCouldBeScrolled(moveDirection, target);
		}
		if (!canBeScrolledInMainDirection) return false;
		if (!activeAxis.current && "changedTouches" in event && (deltaX || deltaY)) activeAxis.current = currentAxis;
		if (!currentAxis) return true;
		var cancelingAxis = activeAxis.current || currentAxis;
		return handleScroll(cancelingAxis, parent, event, cancelingAxis === "h" ? deltaX : deltaY, true);
	}, []);
	var shouldPrevent = React.useCallback(function(_event) {
		var event = _event;
		if (!lockStack.length || lockStack[lockStack.length - 1] !== Style) return;
		var delta = "deltaY" in event ? getDeltaXY(event) : getTouchXY(event);
		var sourceEvent = shouldPreventQueue.current.filter(function(e) {
			return e.name === event.type && (e.target === event.target || event.target === e.shadowParent) && deltaCompare(e.delta, delta);
		})[0];
		if (sourceEvent && sourceEvent.should) {
			if (event.cancelable) event.preventDefault();
			return;
		}
		if (!sourceEvent) {
			var shardNodes = (lastProps.current.shards || []).map(extractRef).filter(Boolean).filter(function(node) {
				return node.contains(event.target);
			});
			if (shardNodes.length > 0 ? shouldCancelEvent(event, shardNodes[0]) : !lastProps.current.noIsolation) {
				if (event.cancelable) event.preventDefault();
			}
		}
	}, []);
	var shouldCancel = React.useCallback(function(name, delta, target, should) {
		var event = {
			name,
			delta,
			target,
			should,
			shadowParent: getOutermostShadowParent(target)
		};
		shouldPreventQueue.current.push(event);
		setTimeout(function() {
			shouldPreventQueue.current = shouldPreventQueue.current.filter(function(e) {
				return e !== event;
			});
		}, 1);
	}, []);
	var scrollTouchStart = React.useCallback(function(event) {
		touchStartRef.current = getTouchXY(event);
		activeAxis.current = void 0;
	}, []);
	var scrollWheel = React.useCallback(function(event) {
		shouldCancel(event.type, getDeltaXY(event), event.target, shouldCancelEvent(event, props.lockRef.current));
	}, []);
	var scrollTouchMove = React.useCallback(function(event) {
		shouldCancel(event.type, getTouchXY(event), event.target, shouldCancelEvent(event, props.lockRef.current));
	}, []);
	React.useEffect(function() {
		lockStack.push(Style);
		props.setCallbacks({
			onScrollCapture: scrollWheel,
			onWheelCapture: scrollWheel,
			onTouchMoveCapture: scrollTouchMove
		});
		document.addEventListener("wheel", shouldPrevent, nonPassive);
		document.addEventListener("touchmove", shouldPrevent, nonPassive);
		document.addEventListener("touchstart", scrollTouchStart, nonPassive);
		return function() {
			lockStack = lockStack.filter(function(inst) {
				return inst !== Style;
			});
			document.removeEventListener("wheel", shouldPrevent, nonPassive);
			document.removeEventListener("touchmove", shouldPrevent, nonPassive);
			document.removeEventListener("touchstart", scrollTouchStart, nonPassive);
		};
	}, []);
	var removeScrollBar = props.removeScrollBar, inert = props.inert;
	return React.createElement(React.Fragment, null, inert ? React.createElement(Style, { styles: generateStyle(id) }) : null, removeScrollBar ? React.createElement(RemoveScrollBar, {
		noRelative: props.noRelative,
		gapMode: props.gapMode
	}) : null);
}
function getOutermostShadowParent(node) {
	var shadowParent = null;
	while (node !== null) {
		if (node instanceof ShadowRoot) {
			shadowParent = node.host;
			node = node.host;
		}
		node = node.parentNode;
	}
	return shadowParent;
}
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/sidecar.js
var sidecar_default = exportSidecar(effectCar, RemoveScrollSideCar);
// ../../node_modules/.bun/react-remove-scroll@2.7.2+adfdc4fce95a09e5/node_modules/react-remove-scroll/dist/es2015/Combination.js
var ReactRemoveScroll = React.forwardRef(function(props, ref) {
	return React.createElement(RemoveScroll, __assign({}, props, {
		ref,
		sideCar: sidecar_default
	}));
});
ReactRemoveScroll.classNames = RemoveScroll.classNames;
// ../../node_modules/.bun/@radix-ui+react-dialog@1.3.4+18c623ec1ec5e4c2/node_modules/@radix-ui/react-dialog/dist/index.mjs
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var DIALOG_NAME = "Dialog";
var [createDialogContext, createDialogScope] = createContextScope(DIALOG_NAME);
var [DialogProvider, useDialogContext] = createDialogContext(DIALOG_NAME);
var Dialog$1 = /* @__PURE__ */ __name((props) => {
	const { __scopeDialog, children, open: openProp, defaultOpen, onOpenChange, modal = true } = props;
	const triggerRef = React.useRef(null);
	const contentRef = React.useRef(null);
	const { nodes: branchNodes, registry: branchRegistry } = useFocusScopeBranchRegistry();
	const [open, setOpen] = useControllableState({
		prop: openProp,
		defaultProp: defaultOpen ?? false,
		onChange: onOpenChange,
		caller: DIALOG_NAME
	});
	const defaultTitleId = useId();
	const defaultContentId = useId();
	const [titleId, setTitleId] = React.useState(defaultTitleId);
	const [contentId, setContentId] = React.useState(defaultContentId);
	const [descriptionIds, setDescriptionIds] = React.useState(() => /* @__PURE__ */ new Set());
	const [titleCount, setTitleCount] = React.useState(0);
	return /* @__PURE__ */ jsx(DialogProvider, {
		scope: __scopeDialog,
		triggerRef,
		contentRef,
		contentId: contentId || defaultContentId,
		setContentId,
		titleId: titleId || defaultTitleId,
		setTitleId,
		descriptionIds,
		setDescriptionIds,
		titlePresent: titleCount > 0,
		descriptionPresent: descriptionIds.size > 0,
		setTitleCount,
		open,
		onOpenChange: setOpen,
		onOpenToggle: React.useCallback(() => setOpen((prevOpen) => !prevOpen), [setOpen]),
		modal,
		branchNodes,
		branchRegistry,
		children
	});
}, "Dialog");
var TRIGGER_NAME = "DialogTrigger";
var DialogTrigger$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogTrigger2(props, forwardedRef) {
	const { __scopeDialog, ...triggerProps } = props;
	const context = useDialogContext(TRIGGER_NAME, __scopeDialog);
	const composedTriggerRef = useComposedRefs(forwardedRef, context.triggerRef);
	return /* @__PURE__ */ jsx(Primitive.button, {
		type: "button",
		"aria-haspopup": "dialog",
		"aria-expanded": context.open,
		"aria-controls": context.open ? context.contentId : void 0,
		"data-state": getState(context.open),
		...triggerProps,
		ref: composedTriggerRef,
		onClick: composeEventHandlers(props.onClick, context.onOpenToggle)
	});
}, "DialogTrigger"));
var PORTAL_NAME = "DialogPortal";
var [PortalProvider, usePortalContext] = createDialogContext(PORTAL_NAME, { forceMount: void 0 });
var DialogPortal$1 = /* @__PURE__ */ __name((props) => {
	const { __scopeDialog, forceMount, children, container } = props;
	const context = useDialogContext(PORTAL_NAME, __scopeDialog);
	return /* @__PURE__ */ jsx(PortalProvider, {
		scope: __scopeDialog,
		forceMount,
		children: React.Children.map(children, (child) => /* @__PURE__ */ jsx(Presence, {
			present: forceMount || context.open,
			children: /* @__PURE__ */ jsx(Portal, {
				asChild: true,
				container,
				children: child
			})
		}))
	});
}, "DialogPortal");
var OVERLAY_NAME = "DialogOverlay";
var DialogOverlay$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogOverlay2(props, forwardedRef) {
	const portalContext = usePortalContext(OVERLAY_NAME, props.__scopeDialog);
	const { forceMount = portalContext.forceMount, ...overlayProps } = props;
	const context = useDialogContext(OVERLAY_NAME, props.__scopeDialog);
	return context.modal ? /* @__PURE__ */ jsx(Presence, {
		present: forceMount || context.open,
		children: /* @__PURE__ */ jsx(DialogOverlayImpl, {
			...overlayProps,
			ref: forwardedRef
		})
	}) : null;
}, "DialogOverlay"));
var Slot = createSlot("DialogOverlay.RemoveScroll");
var DialogOverlayImpl = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogOverlayImpl2(props, forwardedRef) {
	const { __scopeDialog, ...overlayProps } = props;
	const context = useDialogContext(OVERLAY_NAME, __scopeDialog);
	const registerDismissableSurface = useDismissableLayerSurface();
	const composedRefs = useComposedRefs(forwardedRef, registerDismissableSurface);
	return /* @__PURE__ */ jsx(ReactRemoveScroll, {
		as: Slot,
		allowPinchZoom: true,
		shards: React.useMemo(() => [context.contentRef, ...context.branchNodes.map((node) => ({ current: node }))], [context.contentRef, context.branchNodes]),
		children: /* @__PURE__ */ jsx(Primitive.div, {
			"data-state": getState(context.open),
			...overlayProps,
			ref: composedRefs,
			style: {
				pointerEvents: "auto",
				...overlayProps.style
			}
		})
	});
}, "DialogOverlayImpl"));
var CONTENT_NAME = "DialogContent";
var DialogContent$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogContent2(props, forwardedRef) {
	const portalContext = usePortalContext(CONTENT_NAME, props.__scopeDialog);
	const { forceMount = portalContext.forceMount, ...contentProps } = props;
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	return /* @__PURE__ */ jsx(Presence, {
		present: forceMount || context.open,
		children: context.modal ? /* @__PURE__ */ jsx(DialogContentModal, {
			...contentProps,
			ref: forwardedRef
		}) : /* @__PURE__ */ jsx(DialogContentNonModal, {
			...contentProps,
			ref: forwardedRef
		})
	});
}, "DialogContent"));
var DialogContentModal = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogContentModal2(props, forwardedRef) {
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	const contentRef = React.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, context.contentRef, contentRef);
	React.useEffect(() => {
		const content = contentRef.current;
		if (content) {
			const ownerDocument = content.ownerDocument;
			return hideOthers(/* @__PURE__ */ new Set([content]), ownerDocument.body);
		}
	}, []);
	return /* @__PURE__ */ jsx(DialogContentImpl, {
		...props,
		ref: composedRefs,
		trapFocus: context.open,
		disableOutsidePointerEvents: context.open,
		onCloseAutoFocus: composeEventHandlers(props.onCloseAutoFocus, (event) => {
			event.preventDefault();
			context.triggerRef.current?.focus();
		}),
		onPointerDownOutside: composeEventHandlers(props.onPointerDownOutside, (event) => {
			const originalEvent = event.detail.originalEvent;
			const ctrlLeftClick = originalEvent.button === 0 && originalEvent.ctrlKey === true;
			if (originalEvent.button === 2 || ctrlLeftClick) event.preventDefault();
		}),
		onFocusOutside: composeEventHandlers(props.onFocusOutside, (event) => event.preventDefault())
	});
}, "DialogContentModal"));
var DialogContentNonModal = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogContentNonModal2(props, forwardedRef) {
	const context = useDialogContext(CONTENT_NAME, props.__scopeDialog);
	const hasInteractedOutsideRef = React.useRef(false);
	const hasPointerDownOutsideRef = React.useRef(false);
	return /* @__PURE__ */ jsx(DialogContentImpl, {
		...props,
		ref: forwardedRef,
		trapFocus: false,
		disableOutsidePointerEvents: false,
		onCloseAutoFocus: (event) => {
			props.onCloseAutoFocus?.(event);
			if (!event.defaultPrevented) {
				if (!hasInteractedOutsideRef.current) context.triggerRef.current?.focus();
				event.preventDefault();
			}
			hasInteractedOutsideRef.current = false;
			hasPointerDownOutsideRef.current = false;
		},
		onInteractOutside: (event) => {
			props.onInteractOutside?.(event);
			if (!event.defaultPrevented) {
				hasInteractedOutsideRef.current = true;
				if (event.detail.originalEvent.type === "pointerdown") hasPointerDownOutsideRef.current = true;
			}
			const target = event.target;
			if (context.triggerRef.current?.contains(target)) event.preventDefault();
			if (event.detail.originalEvent.type === "focusin" && hasPointerDownOutsideRef.current) event.preventDefault();
		}
	});
}, "DialogContentNonModal"));
var DialogContentImpl = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogContentImpl2(props, forwardedRef) {
	const { __scopeDialog, trapFocus, onOpenAutoFocus, onCloseAutoFocus, "aria-describedby": ariaDescribedby, children, id: idProp, ...contentProps } = props;
	const context = useDialogContext(CONTENT_NAME, __scopeDialog);
	useFocusGuards();
	const { setContentId } = context;
	useLayoutEffect2(() => {
		setContentId(toValidId(idProp) || void 0);
		return () => setContentId(void 0);
	}, [idProp, setContentId]);
	return /* @__PURE__ */ jsx(FocusScopeBranchProvider, {
		registry: context.branchRegistry,
		children: /* @__PURE__ */ jsx(FocusScope, {
			asChild: true,
			loop: true,
			trapped: trapFocus,
			branches: context.branchNodes,
			onMountAutoFocus: onOpenAutoFocus,
			onUnmountAutoFocus: onCloseAutoFocus,
			children: /* @__PURE__ */ jsx(DismissableLayer, {
				role: "dialog",
				id: context.contentId,
				"aria-labelledby": context.titlePresent ? context.titleId : void 0,
				"aria-describedby": context.descriptionPresent ? concatAriaDescribedby(ariaDescribedby, ...context.descriptionIds) : ariaDescribedby,
				"data-state": getState(context.open),
				...contentProps,
				ref: forwardedRef,
				deferPointerDownOutside: true,
				onDismiss: () => context.onOpenChange(false),
				children
			})
		})
	});
}, "DialogContentImpl"));
var DialogTitle$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogTitle2(props, forwardedRef) {
	const { __scopeDialog, id: idProp, ...titleProps } = props;
	const context = useDialogContext("DialogTitle", __scopeDialog);
	const { setTitleCount, setTitleId } = context;
	useLayoutEffect2(() => {
		setTitleCount((count) => count + 1);
		return () => setTitleCount((count) => count - 1);
	}, [setTitleCount]);
	useLayoutEffect2(() => {
		setTitleId(toValidId(idProp) || void 0);
		return () => setTitleId(void 0);
	}, [idProp, setTitleId]);
	return /* @__PURE__ */ jsx(Primitive.h2, {
		id: context.titleId,
		...titleProps,
		ref: forwardedRef
	});
}, "DialogTitle"));
var DialogDescription$1 = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogDescription2(props, forwardedRef) {
	const { __scopeDialog, id: idProp, ...descriptionProps } = props;
	const { setDescriptionIds } = useDialogContext("DialogDescription", __scopeDialog);
	const generatedId = useId();
	const id = toValidId(idProp) || generatedId;
	useLayoutEffect2(() => {
		setDescriptionIds((descriptionIds) => {
			if (descriptionIds.has(id)) return descriptionIds;
			const newDescriptionIds = new Set(descriptionIds);
			newDescriptionIds.add(id);
			return newDescriptionIds;
		});
		return () => {
			setDescriptionIds((descriptionIds) => {
				const newDescriptionIds = new Set(descriptionIds);
				newDescriptionIds.delete(id);
				return newDescriptionIds.size === descriptionIds.size ? descriptionIds : newDescriptionIds;
			});
		};
	}, [setDescriptionIds, id]);
	return /* @__PURE__ */ jsx(Primitive.p, {
		id,
		...descriptionProps,
		ref: forwardedRef
	});
}, "DialogDescription"));
var CLOSE_NAME = "DialogClose";
var DialogClose = /* @__PURE__ */ React.forwardRef(/* @__PURE__ */ __name(function DialogClose2(props, forwardedRef) {
	const { __scopeDialog, ...closeProps } = props;
	const context = useDialogContext(CLOSE_NAME, __scopeDialog);
	return /* @__PURE__ */ jsx(Primitive.button, {
		type: "button",
		...closeProps,
		ref: forwardedRef,
		onClick: composeEventHandlers(props.onClick, () => context.onOpenChange(false))
	});
}, "DialogClose"));
function concatAriaDescribedby(...values) {
	const ids = /* @__PURE__ */ new Set();
	for (const value of values) {
		if (typeof value !== "string") continue;
		for (const id of value.trim().split(/\s+/)) if (id) ids.add(id);
	}
	return ids.size > 0 ? Array.from(ids).join(" ") : void 0;
}
__name(concatAriaDescribedby, "concatAriaDescribedby");
function getState(open) {
	return open ? "open" : "closed";
}
__name(getState, "getState");
function toValidId(value) {
	if (typeof value === "number") return String(value);
	return value;
}
__name(toValidId, "toValidId");
// ../../packages/ui/src/components/ui/dialog.tsx
var Dialog = Dialog$1;
var DialogTrigger = DialogTrigger$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(DialogPortal, { children: [/* @__PURE__ */ jsx(DialogOverlay, {}), /* @__PURE__ */ jsxs(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg", className),
	...props,
	children: [children, /* @__PURE__ */ jsxs(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity data-[state=open]:bg-accent data-[state=open]:text-muted-foreground hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
		children: [/* @__PURE__ */ jsx(X, { className: "h-4 w-4" }), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ jsx("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ jsx("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
// ../../packages/linea-shared/src/lib/variants.ts
function optionQueryParamKey(optionKey) {
	return optionKey;
}
function getVariantOption(variant, optionKey) {
	const option = variant.associated_options?.[optionKey];
	if (!option) return null;
	if (option.type === "color" || option.type === "single-select") return option;
	return null;
}
function getOptionSelectionValue(option) {
	return option.type === "color" ? option.value.name : option.value;
}
function getVariantOptionSelection(variant, optionKeys) {
	const selection = {};
	for (const key of optionKeys) {
		const option = getVariantOption(variant, key);
		if (option) selection[key] = getOptionSelectionValue(option);
	}
	return selection;
}
function hasAllOptionsSelected(optionKeys, selectedOptions) {
	return optionKeys.length > 0 && optionKeys.every((key) => !!selectedOptions[key]);
}
function findVariantBySelection(variants, optionKeys, selectedOptions) {
	if (!hasAllOptionsSelected(optionKeys, selectedOptions)) return null;
	return variants.find((variant) => optionKeys.every((key) => {
		const option = getVariantOption(variant, key);
		return option ? getOptionSelectionValue(option) === selectedOptions[key] : false;
	})) ?? null;
}
function getDefaultVariant(product) {
	if (!product.has_variant || product.variants.length === 0) return null;
	return product.variants.find((variant) => variant.is_default) ?? product.variants[0] ?? null;
}
// ../../packages/linea-shared/src/product.tsx
function WishlistButton({ active, onClick, className = "" }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick,
		className: `absolute top-2 right-2 z-10 p-1.5 rounded-full bg-white/80 backdrop-blur-sm hover:bg-white transition-colors ${className}`,
		"aria-label": active ? "Remove from favorites" : "Add to favorites",
		children: /* @__PURE__ */ jsx("svg", {
			xmlns: "http://www.w3.org/2000/svg",
			fill: active ? "currentColor" : "none",
			viewBox: "0 0 24 24",
			strokeWidth: "1.5",
			stroke: "currentColor",
			className: `w-4 h-4 transition-colors ${active ? "text-red-500" : "text-foreground/70 hover:text-foreground"}`,
			role: "img",
			"aria-label": "Heart icon",
			children: /* @__PURE__ */ jsx("path", {
				strokeLinecap: "round",
				strokeLinejoin: "round",
				d: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z"
			})
		})
	});
}
var isVariantPurchasable = (variant) => {
	return variant.stock_available;
};
var isColorVariantOptionValue = (value) => {
	if (typeof value !== "object" || value === null) return false;
	const maybeColor = value;
	return typeof maybeColor.name === "string" && typeof maybeColor.hexcode === "string";
};
var getVariantOptionValues = (option) => {
	const values = [];
	const seen = /* @__PURE__ */ new Set();
	if (option.type === "color") {
		for (const rawValue of option.value) {
			if (!isColorVariantOptionValue(rawValue)) continue;
			const selectionValue = rawValue.name;
			if (seen.has(selectionValue)) continue;
			seen.add(selectionValue);
			values.push({
				selectionValue,
				label: rawValue.name,
				hexcode: rawValue.hexcode
			});
		}
		return values;
	}
	for (const rawValue of option.value) {
		if (typeof rawValue !== "string") continue;
		if (seen.has(rawValue)) continue;
		seen.add(rawValue);
		values.push({
			selectionValue: rawValue,
			label: rawValue
		});
	}
	return values;
};
function ProductInfo({ product, selectedVariantId, selectedOptions, allOptionsSelected, onOptionChange, LinkComponent, isInWishlist, onToggleWishlist }) {
	const { addToCart } = useCheckout();
	const [quantity, setQuantity] = useState(1);
	const [adding, setAdding] = useState(false);
	const wishlisted = isInWishlist(product.id, selectedVariantId);
	const selectedVariant = product.has_variant ? product.variants.find((v) => v.id === selectedVariantId) : null;
	const optionGroups = useMemo(() => {
		if (!product.has_variant || !product.variant_options) return [];
		const baseSelection = product.variant_options.map((option) => option.key).reduce((acc, key) => {
			const value = selectedOptions[key];
			if (value) acc[key] = value;
			return acc;
		}, {});
		const matchesSelection = (variant, selection) => {
			return Object.entries(selection).every(([key, expectedValue]) => {
				const option = getVariantOption(variant, key);
				return option ? getOptionSelectionValue(option) === expectedValue : false;
			});
		};
		return product.variant_options.map((option) => {
			return {
				option,
				values: getVariantOptionValues(option).map((optionValue) => {
					const candidateSelection = {
						...baseSelection,
						[option.key]: optionValue.selectionValue
					};
					const isPurchasable = product.variants.some((variant) => {
						return matchesSelection(variant, candidateSelection) && isVariantPurchasable(variant);
					});
					return {
						selectionValue: optionValue.selectionValue,
						label: optionValue.label,
						hexcode: optionValue.hexcode,
						isPurchasable
					};
				})
			};
		});
	}, [product, selectedOptions]);
	const displayPricing = selectedVariant?.pricing ?? product.pricing ?? product.variants.find((variant) => variant.is_default)?.pricing ?? null;
	const hasCompleteVariantSelection = !product.has_variant || allOptionsSelected && !!selectedVariant;
	const isPurchasable = product.has_variant ? selectedVariant ? isVariantPurchasable(selectedVariant) : false : product.stock_available;
	const canAddToCart = hasCompleteVariantSelection && isPurchasable && !adding;
	const categoryName = product.categories?.[0]?.name;
	const categorySlug = product.categories?.[0]?.slug;
	const handleAddToCart = async () => {
		if (product.has_variant && !selectedVariantId) return;
		setAdding(true);
		try {
			await addToCart(product.id, selectedVariantId, quantity);
		} finally {
			setAdding(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "hidden lg:block",
				children: /* @__PURE__ */ jsx(Breadcrumb, { children: /* @__PURE__ */ jsxs(BreadcrumbList, { children: [
					/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbLink, {
						asChild: true,
						children: /* @__PURE__ */ jsx(LinkComponent, {
							route: { path: "/" },
							children: "Home"
						})
					}) }),
					categoryName && categorySlug && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(BreadcrumbSeparator, {}), /* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbLink, {
						asChild: true,
						children: /* @__PURE__ */ jsx(LinkComponent, {
							route: { path: `/category/${categorySlug}` },
							children: categoryName
						})
					}) })] }),
					/* @__PURE__ */ jsx(BreadcrumbSeparator, {}),
					/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbPage, { children: product.name }) })
				] }) })
			}),
			/* @__PURE__ */ jsx("div", {
				className: "space-y-2",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex justify-between items-start",
					children: [/* @__PURE__ */ jsxs("div", { children: [categoryName && /* @__PURE__ */ jsx("p", {
						className: "text-sm font-light text-muted-foreground mb-1",
						children: categoryName
					}), /* @__PURE__ */ jsx("h1", {
						className: "text-2xl md:text-3xl font-light text-foreground",
						children: product.name
					})] }), /* @__PURE__ */ jsx("div", {
						className: "text-right",
						children: /* @__PURE__ */ jsx("p", {
							className: "text-xl font-light text-foreground",
							children: displayPricing && formatPrice(displayPricing.selling_price, displayPricing.currency)
						})
					})]
				})
			}),
			product.has_variant && product.variant_options && /* @__PURE__ */ jsx("div", {
				className: "space-y-4 py-4 border-b border-border",
				children: optionGroups.map(({ option, values }) => /* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-light text-foreground capitalize",
						children: option.name
					}), /* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap gap-2",
						children: values.map(({ selectionValue, label, hexcode, isPurchasable }) => {
							const isColor = option.type === "color";
							const isSelected = selectedOptions[option.key] === selectionValue;
							return /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => onOptionChange(option.key, selectionValue),
								"aria-disabled": !isPurchasable,
								disabled: !isPurchasable,
								title: label,
								className: `text-sm font-light border transition-colors ${isColor ? "size-9 rounded-full p-0.5" : "px-4 py-2"} ${isSelected ? "border-foreground" : "border-border hover:border-foreground"} ${!isPurchasable ? "opacity-50 cursor-not-allowed" : ""}`,
								children: isColor ? /* @__PURE__ */ jsx("span", {
									className: "block size-full rounded-full",
									style: { backgroundColor: hexcode }
								}) : label
							}, `${option.key}-${selectionValue}`);
						})
					})]
				}, option.key))
			}),
			product.attributes.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "space-y-4 py-4 border-b border-border",
				children: product.attributes.map((attr) => /* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-light text-foreground capitalize",
						children: attr.name
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm font-light text-muted-foreground",
						children: String(attr.value)
					})]
				}, attr.key))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "space-y-4",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-sm font-light text-foreground",
						children: "Quantity"
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center border border-border",
						children: [
							/* @__PURE__ */ jsx(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setQuantity((prev) => Math.max(1, prev - 1)),
								className: "h-10 w-10 p-0 hover:bg-transparent hover:opacity-50 rounded-none border-none",
								children: /* @__PURE__ */ jsx(Minus, { className: "h-4 w-4" })
							}),
							/* @__PURE__ */ jsx("span", {
								className: "h-10 flex items-center px-4 text-sm font-light min-w-12 justify-center border-l border-r border-border",
								children: quantity
							}),
							/* @__PURE__ */ jsx(Button, {
								variant: "ghost",
								size: "sm",
								onClick: () => setQuantity((prev) => prev + 1),
								className: "h-10 w-10 p-0 hover:bg-transparent hover:opacity-50 rounded-none border-none",
								children: /* @__PURE__ */ jsx(Plus, { className: "h-4 w-4" })
							})
						]
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ jsx(Button, {
						className: "flex-1 h-12 bg-foreground text-background hover:bg-foreground/90 font-light rounded-none",
						onClick: handleAddToCart,
						disabled: !canAddToCart,
						children: !hasCompleteVariantSelection ? "Select options" : !isPurchasable ? "Out of Stock" : adding ? "Adding..." : "Add to Bag"
					}), /* @__PURE__ */ jsx(Button, {
						variant: "outline",
						className: "h-12 w-12 shrink-0 rounded-none border-border hover:bg-transparent",
						onClick: () => onToggleWishlist(product.id, selectedVariantId),
						"aria-label": wishlisted ? "Remove from favorites" : "Add to favorites",
						children: /* @__PURE__ */ jsx(Heart, { className: `h-5 w-5 transition-colors ${wishlisted ? "fill-red-500 text-red-500" : "text-foreground"}` })
					})]
				})]
			})
		]
	});
}
function ImageZoom({ images, initialIndex, isOpen, onClose }) {
	const scrollRef = useRef(null);
	useEffect(() => {
		const handleEscKey = (event) => {
			if (event.key === "Escape") onClose();
		};
		if (isOpen) {
			document.addEventListener("keydown", handleEscKey);
			document.body.style.overflow = "hidden";
		}
		return () => {
			document.removeEventListener("keydown", handleEscKey);
			document.body.style.overflow = "unset";
		};
	}, [isOpen, onClose]);
	useEffect(() => {
		if (isOpen && scrollRef.current) {
			const imageElement = scrollRef.current.children[0]?.children[initialIndex];
			if (imageElement) imageElement.scrollIntoView();
		}
	}, [isOpen, initialIndex]);
	if (!isOpen) return null;
	const handleBackdropKeyDown = (event) => {
		if (event.key === "Enter" || event.key === " ") {
			event.preventDefault();
			onClose();
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-50 bg-black/90 backdrop-blur-sm animate-fade-in",
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				className: "absolute inset-0 border-0 p-0 cursor-pointer bg-transparent",
				onClick: onClose,
				onKeyDown: handleBackdropKeyDown,
				"aria-label": "Close image zoom"
			}),
			/* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "sm",
				onClick: onClose,
				className: "absolute top-6 right-6 z-10 hover:bg-transparent text-black border-none p-2",
				children: /* @__PURE__ */ jsx(X, { className: "h-8 w-8" })
			}),
			/* @__PURE__ */ jsx("div", {
				ref: scrollRef,
				className: "relative w-full h-full overflow-y-auto",
				children: /* @__PURE__ */ jsx("div", {
					className: "space-y-4",
					children: images.map((image) => /* @__PURE__ */ jsx("div", {
						className: "w-full flex justify-center",
						children: /* @__PURE__ */ jsx(StorefrontImage, {
							image,
							alt: image.alternate_text || "Product view",
							variant: "zoom",
							width: 1200,
							height: 1200,
							className: "w-full max-w-none object-cover animate-scale-in"
						})
					}, image.id))
				})
			})
		]
	});
}
function ProductImageGallery({ images, productName }) {
	const [currentImageIndex, setCurrentImageIndex] = useState(0);
	const [isZoomOpen, setIsZoomOpen] = useState(false);
	const [zoomInitialIndex, setZoomInitialIndex] = useState(0);
	const touchStartX = useRef(null);
	const touchEndX = useRef(null);
	const nextImage = () => {
		setCurrentImageIndex((prev) => (prev + 1) % images.length);
	};
	const prevImage = () => {
		setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
	};
	const handleImageClick = (index) => {
		setZoomInitialIndex(index);
		setIsZoomOpen(true);
	};
	const handleTouchStart = (e) => {
		touchStartX.current = e.touches[0].clientX;
	};
	const handleTouchMove = (e) => {
		touchEndX.current = e.touches[0].clientX;
	};
	const handleTouchEnd = () => {
		if (!touchStartX.current || !touchEndX.current) return;
		const difference = touchStartX.current - touchEndX.current;
		if (Math.abs(difference) > 50) {
			if (difference > 0) nextImage();
			else prevImage();
		}
		touchStartX.current = null;
		touchEndX.current = null;
	};
	if (images.length === 0) return /* @__PURE__ */ jsx("div", {
		className: "w-full aspect-square bg-muted/10 flex items-center justify-center",
		children: /* @__PURE__ */ jsx("p", {
			className: "text-sm text-muted-foreground",
			children: "No images"
		})
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "w-full",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "hidden lg:block",
				children: /* @__PURE__ */ jsx("div", {
					className: "space-y-4",
					children: images.map((image, index) => {
						const handleKeyDown = (e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								handleImageClick(index);
							}
						};
						return /* @__PURE__ */ jsx("button", {
							type: "button",
							className: "w-full aspect-square overflow-hidden cursor-pointer group border-0 p-0 bg-transparent",
							onClick: () => handleImageClick(index),
							onKeyDown: handleKeyDown,
							"aria-label": `View ${productName} image ${index + 1}`,
							children: /* @__PURE__ */ jsx(StorefrontImage, {
								image,
								alt: image.alternate_text || `${productName} view ${index + 1}`,
								variant: "standard",
								width: 800,
								height: 800,
								loading: index === 0 ? "eager" : "lazy",
								fetchPriority: index === 0 ? "high" : void 0,
								className: "w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
							})
						}, image.id);
					})
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "lg:hidden",
				children: /* @__PURE__ */ jsxs("div", {
					className: "relative",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						className: "w-full aspect-square overflow-hidden cursor-pointer group touch-pan-y border-0 p-0 bg-transparent",
						onClick: () => handleImageClick(currentImageIndex),
						onKeyDown: (e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								handleImageClick(currentImageIndex);
							}
						},
						onTouchStart: handleTouchStart,
						onTouchMove: handleTouchMove,
						onTouchEnd: handleTouchEnd,
						"aria-label": `View ${productName} image ${currentImageIndex + 1}`,
						children: /* @__PURE__ */ jsx(StorefrontImage, {
							image: images[currentImageIndex],
							alt: images[currentImageIndex].alternate_text || `${productName} view ${currentImageIndex + 1}`,
							variant: "standard",
							width: 800,
							height: 800,
							loading: "eager",
							fetchPriority: "high",
							className: "w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 select-none"
						})
					}), /* @__PURE__ */ jsx("div", {
						className: "flex justify-center mt-4 gap-2",
						children: images.map((image, index) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setCurrentImageIndex(index),
							className: `w-2 h-2 rounded-full transition-colors ${index === currentImageIndex ? "bg-foreground" : "bg-muted"}`,
							"aria-label": `Go to image ${index + 1}`
						}, image.id))
					})]
				})
			}),
			/* @__PURE__ */ jsx(ImageZoom, {
				images,
				initialIndex: zoomInitialIndex,
				isOpen: isZoomOpen,
				onClose: () => setIsZoomOpen(false)
			})
		]
	});
}
var ReviewStar = ({ filled, onClick, className }) => /* @__PURE__ */ jsx("button", {
	type: "button",
	onClick,
	className: `cursor-pointer ${className}`,
	"aria-label": filled ? "Filled star" : "Empty star",
	children: /* @__PURE__ */ jsx("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		viewBox: "0 0 20 20",
		fill: "currentColor",
		className: `w-5 h-5 ${filled ? "text-foreground" : "text-muted-foreground/30"}`,
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", {
			fillRule: "evenodd",
			d: "M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z",
			clipRule: "evenodd"
		})
	})
});
function ReviewProduct() {
	const [rating, setRating] = useState(0);
	const [review, setReview] = useState("");
	const [isOpen, setIsOpen] = useState(false);
	const submitReview = () => {
		setIsOpen(false);
		setRating(0);
		setReview("");
	};
	return /* @__PURE__ */ jsxs(Dialog, {
		open: isOpen,
		onOpenChange: setIsOpen,
		children: [/* @__PURE__ */ jsx(DialogTrigger, {
			asChild: true,
			children: /* @__PURE__ */ jsx(Button, {
				variant: "outline",
				className: "w-full h-12 font-light rounded-none border-foreground text-foreground hover:bg-foreground hover:text-background",
				children: "Review product"
			})
		}), /* @__PURE__ */ jsxs(DialogContent, {
			className: "sm:max-w-md !rounded-none",
			children: [/* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsx(DialogTitle, {
				className: "font-light text-xl",
				children: "Review product"
			}) }), /* @__PURE__ */ jsxs("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ jsxs("fieldset", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rating",
							className: "text-sm font-light text-foreground",
							children: "Rating"
						}), /* @__PURE__ */ jsx("div", {
							className: "flex items-center gap-1",
							id: "rating",
							children: [
								1,
								2,
								3,
								4,
								5
							].map((star) => /* @__PURE__ */ jsx(ReviewStar, {
								filled: star <= rating,
								onClick: () => setRating(star)
							}, star))
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-3",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "review-textarea",
							className: "text-sm font-light text-foreground",
							children: "Your review"
						}), /* @__PURE__ */ jsx(Textarea, {
							id: "review-textarea",
							value: review,
							onChange: (e) => setReview(e.target.value),
							placeholder: "Share your thoughts about this product...",
							className: "min-h-24 resize-none rounded-none font-light"
						})]
					}),
					/* @__PURE__ */ jsx(Button, {
						onClick: submitReview,
						disabled: rating === 0 || review.trim() === "",
						className: "w-full h-12 bg-foreground text-background hover:bg-foreground/90 font-light rounded-none",
						children: "Submit review"
					})
				]
			})]
		})]
	});
}
var DescriptionStar = ({ filled, className }) => /* @__PURE__ */ jsx("svg", {
	xmlns: "http://www.w3.org/2000/svg",
	viewBox: "0 0 20 20",
	fill: "currentColor",
	className: `w-3 h-3 ${filled ? "text-foreground" : "text-muted-foreground/30"} ${className}`,
	role: "img",
	"aria-label": filled ? "Filled star" : "Empty star",
	children: /* @__PURE__ */ jsx("path", {
		fillRule: "evenodd",
		d: "M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.381c-.833.067-1.171 1.107-.536 1.651l3.62 3.102-1.106 4.637c-.194.813.691 1.456 1.405 1.02L10 15.591l4.069 2.485c.713.436 1.598-.207 1.404-1.02l-1.106-4.637 3.62-3.102c.635-.544.297-1.584-.536-1.65l-4.752-.382-1.831-4.401Z",
		clipRule: "evenodd"
	})
});
function ProductDescription({ product }) {
	const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
	const [isDetailsOpen, setIsDetailsOpen] = useState(false);
	const [isCareOpen, setIsCareOpen] = useState(false);
	const [isReviewsOpen, setIsReviewsOpen] = useState(false);
	const averageRating = product.reviews_count > 0 ? product.reviews_rating_sum / product.reviews_count : 0;
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-0 mt-8 border-t border-border",
		children: [
			product.short_description && /* @__PURE__ */ jsxs("div", {
				className: "border-b border-border",
				children: [/* @__PURE__ */ jsxs(Button, {
					variant: "ghost",
					onClick: () => setIsDescriptionOpen(!isDescriptionOpen),
					className: "w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none",
					children: [/* @__PURE__ */ jsx("span", { children: "Description" }), isDescriptionOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })]
				}), isDescriptionOpen && /* @__PURE__ */ jsx("div", {
					className: "pb-6 space-y-4",
					children: /* @__PURE__ */ jsx("p", {
						className: "text-sm font-light text-muted-foreground leading-relaxed",
						children: product.short_description
					})
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "border-b border-border",
				children: [/* @__PURE__ */ jsxs(Button, {
					variant: "ghost",
					onClick: () => setIsDetailsOpen(!isDetailsOpen),
					className: "w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none",
					children: [/* @__PURE__ */ jsx("span", { children: "Product Details" }), isDetailsOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })]
				}), isDetailsOpen && /* @__PURE__ */ jsxs("div", {
					className: "pb-6 space-y-3",
					children: [product.sku && /* @__PURE__ */ jsxs("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-sm font-light text-muted-foreground",
							children: "SKU"
						}), /* @__PURE__ */ jsx("span", {
							className: "text-sm font-light text-foreground",
							children: product.sku
						})]
					}), product.attributes.map((attr) => /* @__PURE__ */ jsxs("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-sm font-light text-muted-foreground capitalize",
							children: attr.name
						}), /* @__PURE__ */ jsx("span", {
							className: "text-sm font-light text-foreground",
							children: String(attr.value)
						})]
					}, attr.key))]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "border-b border-border",
				children: [/* @__PURE__ */ jsxs(Button, {
					variant: "ghost",
					onClick: () => setIsCareOpen(!isCareOpen),
					className: "w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none",
					children: [/* @__PURE__ */ jsx("span", { children: "Care & Cleaning" }), isCareOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })]
				}), isCareOpen && /* @__PURE__ */ jsx("div", {
					className: "pb-6 space-y-4",
					children: /* @__PURE__ */ jsxs("ul", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ jsx("li", {
								className: "text-sm font-light text-muted-foreground",
								children: "- Clean with a soft, dry cloth after each wear"
							}),
							/* @__PURE__ */ jsx("li", {
								className: "text-sm font-light text-muted-foreground",
								children: "- Avoid contact with perfumes, lotions, and cleaning products"
							}),
							/* @__PURE__ */ jsx("li", {
								className: "text-sm font-light text-muted-foreground",
								children: "- Store in the provided jewelry pouch when not wearing"
							}),
							/* @__PURE__ */ jsx("li", {
								className: "text-sm font-light text-muted-foreground",
								children: "- Remove before swimming, exercising, or showering"
							})
						]
					})
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "border-b border-border lg:mb-16",
				children: [/* @__PURE__ */ jsxs(Button, {
					variant: "ghost",
					onClick: () => setIsReviewsOpen(!isReviewsOpen),
					className: "w-full h-14 px-0 justify-between hover:bg-transparent font-light rounded-none",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ jsx("span", { children: "Customer Reviews" }), product.reviews_count > 0 && /* @__PURE__ */ jsxs("div", {
							className: "flex items-center",
							children: [[
								1,
								2,
								3,
								4,
								5
							].map((star) => /* @__PURE__ */ jsx(DescriptionStar, { filled: star <= Math.round(averageRating) }, star)), /* @__PURE__ */ jsx("span", {
								className: "text-sm font-light text-muted-foreground ml-1",
								children: averageRating.toFixed(1)
							})]
						})]
					}), isReviewsOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "h-4 w-4" })]
				}), isReviewsOpen && /* @__PURE__ */ jsxs("div", {
					className: "pb-6 space-y-6",
					children: [/* @__PURE__ */ jsx(ReviewProduct, {}), product.reviews_count === 0 && /* @__PURE__ */ jsx("p", {
						className: "text-sm font-light text-muted-foreground",
						children: "No reviews yet. Be the first to review this product."
					})]
				})]
			})
		]
	});
}
export { BreadcrumbList as C, BreadcrumbLink as S, BreadcrumbSeparator as T, DialogTrigger$1 as _, findVariantBySelection as a, Breadcrumb as b, hasAllOptionsSelected as c, DialogClose as d, DialogContent$1 as f, DialogTitle$1 as g, DialogPortal$1 as h, WishlistButton as i, optionQueryParamKey as l, DialogOverlay$1 as m, ProductImageGallery as n, getDefaultVariant as o, DialogDescription$1 as p, ProductInfo as r, getVariantOptionSelection as s, ProductDescription as t, Dialog$1 as u, Card as v, BreadcrumbPage as w, BreadcrumbItem as x, CardContent as y };

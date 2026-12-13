import { C as composeEventHandlers, F as formatPrice, T as LineaLink, b as createContextScope, c as cva, h as createCollection, j as StorefrontImage, l as useControllableState, m as Primitive, r as useSize, s as cn, u as Presence, w as useWishlist, x as useComposedRefs } from "./Layout_Cwp6gHWc.mjs";
import { t as useDirection } from "./dist_6chup7h-.mjs";
import { t as Button } from "./button_DvZlCnFY.mjs";
import { C as BreadcrumbList, S as BreadcrumbLink, T as BreadcrumbSeparator, _ as DialogTrigger, b as Breadcrumb, d as DialogClose, f as DialogContent, g as DialogTitle, h as DialogPortal, i as WishlistButton, m as DialogOverlay, p as DialogDescription, u as Dialog, v as Card, w as BreadcrumbPage, x as BreadcrumbItem, y as CardContent } from "./product_DX8HXxdi.mjs";
import * as React2 from "react";
import { useCallback, useEffect, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
// ../../node_modules/.bun/@radix-ui+react-use-is-hydrated@0.1.5+adfdc4fce95a09e5/node_modules/@radix-ui/react-use-is-hydrated/dist/index.mjs
var __defProp$5 = Object.defineProperty;
var __name$5 = (target, value) => __defProp$5(target, "name", {
	value,
	configurable: true
});
var _isHydrated = false;
function useIsHydrated() {
	const [isHydrated, setIsHydrated] = React2.useState(_isHydrated);
	React2.useEffect(() => {
		if (!_isHydrated) {
			_isHydrated = true;
			setIsHydrated(true);
		}
	}, []);
	return isHydrated;
}
__name$5(useIsHydrated, "useIsHydrated");
var useReactSyncExternalStore = React2[" useSyncExternalStore ".trim().toString()];
function subscribe() {
	return () => {};
}
__name$5(subscribe, "subscribe");
function useIsHydratedModern() {
	return useReactSyncExternalStore(subscribe, () => true, () => false);
}
__name$5(useIsHydratedModern, "useIsHydratedModern");
var useIsHydrated2 = typeof useReactSyncExternalStore === "function" ? useIsHydratedModern : useIsHydrated;
// ../../node_modules/.bun/@radix-ui+react-checkbox@1.4.4+18c623ec1ec5e4c2/node_modules/@radix-ui/react-checkbox/dist/index.mjs
var __defProp$4 = Object.defineProperty;
var __name$4 = (target, value) => __defProp$4(target, "name", {
	value,
	configurable: true
});
var CHECKBOX_NAME = "Checkbox";
var [createCheckboxContext, createCheckboxScope] = createContextScope(CHECKBOX_NAME);
var [CheckboxProviderImpl, useCheckboxContext] = createCheckboxContext(CHECKBOX_NAME);
function CheckboxProvider(props) {
	const { __scopeCheckbox, checked: checkedProp, children, defaultChecked, disabled, form, name, onCheckedChange, required, value = "on", internal_do_not_use_render } = props;
	const [checked, setChecked] = useControllableState({
		prop: checkedProp,
		defaultProp: defaultChecked ?? false,
		onChange: onCheckedChange,
		caller: CHECKBOX_NAME
	});
	const [control, setControl] = React2.useState(null);
	const [bubbleInput, setBubbleInput] = React2.useState(null);
	const [userClick, setUserClick] = React2.useState(null);
	const isHydrated = useIsHydrated2();
	const isFormControl = control ? !!form || !!control.closest("form") : !isHydrated;
	const context = {
		checked,
		disabled,
		setChecked,
		control,
		setControl,
		name,
		form,
		value,
		userClick,
		onUserClick: setUserClick,
		required,
		defaultChecked: isIndeterminate(defaultChecked) ? false : defaultChecked,
		isFormControl,
		bubbleInput,
		setBubbleInput
	};
	return /* @__PURE__ */ jsx(CheckboxProviderImpl, {
		scope: __scopeCheckbox,
		...context,
		children: isFunction$1(internal_do_not_use_render) ? internal_do_not_use_render(context) : children
	});
}
__name$4(CheckboxProvider, "CheckboxProvider");
var TRIGGER_NAME = "CheckboxTrigger";
var CheckboxTrigger = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name$4(function CheckboxTrigger2({ __scopeCheckbox, onKeyDown, onClick, ...checkboxProps }, forwardedRef) {
	const { control, value, disabled, checked, required, setControl, setChecked, onUserClick, isFormControl, bubbleInput } = useCheckboxContext(TRIGGER_NAME, __scopeCheckbox);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const initialCheckedStateRef = React2.useRef(checked);
	React2.useEffect(() => {
		const form = control?.form;
		if (form) {
			const reset = /* @__PURE__ */ __name$4(() => setChecked(initialCheckedStateRef.current), "reset");
			form.addEventListener("reset", reset);
			return () => form.removeEventListener("reset", reset);
		}
	}, [control, setChecked]);
	return /* @__PURE__ */ jsx(Primitive.button, {
		type: "button",
		role: "checkbox",
		"aria-checked": isIndeterminate(checked) ? "mixed" : checked,
		"aria-required": required,
		"data-state": getState(checked),
		"data-disabled": disabled ? "" : void 0,
		disabled,
		value,
		...checkboxProps,
		ref: composedRefs,
		onKeyDown: composeEventHandlers(onKeyDown, (event) => {
			if (event.key === "Enter") event.preventDefault();
		}),
		onClick: composeEventHandlers(onClick, (event) => {
			const hasConsumerStoppedPropagation = event.isPropagationStopped();
			onUserClick({
				requestedChecked: isIndeterminate(checked) ? true : !checked,
				hasConsumerStoppedPropagation
			});
			setChecked((prevChecked) => isIndeterminate(prevChecked) ? true : !prevChecked);
			if (bubbleInput && isFormControl) {
				if (!hasConsumerStoppedPropagation) event.stopPropagation();
			}
		})
	});
}, "CheckboxTrigger"));
var Checkbox$1 = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name$4(function Checkbox2(props, forwardedRef) {
	const { __scopeCheckbox, name, checked, defaultChecked, required, disabled, value, onCheckedChange, form, ...checkboxProps } = props;
	return /* @__PURE__ */ jsx(CheckboxProvider, {
		__scopeCheckbox,
		checked,
		defaultChecked,
		disabled,
		required,
		onCheckedChange,
		name,
		form,
		value,
		internal_do_not_use_render: ({ isFormControl }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(CheckboxTrigger, {
			...checkboxProps,
			ref: forwardedRef,
			__scopeCheckbox
		}), isFormControl && /* @__PURE__ */ jsx(CheckboxBubbleInput, { __scopeCheckbox })] })
	});
}, "Checkbox"));
var INDICATOR_NAME = "CheckboxIndicator";
var CheckboxIndicator = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name$4(function CheckboxIndicator2(props, forwardedRef) {
	const { __scopeCheckbox, forceMount, ...indicatorProps } = props;
	const context = useCheckboxContext(INDICATOR_NAME, __scopeCheckbox);
	return /* @__PURE__ */ jsx(Presence, {
		present: forceMount || isIndeterminate(context.checked) || context.checked === true,
		children: /* @__PURE__ */ jsx(Primitive.span, {
			"data-state": getState(context.checked),
			"data-disabled": context.disabled ? "" : void 0,
			...indicatorProps,
			ref: forwardedRef,
			style: {
				pointerEvents: "none",
				...props.style
			}
		})
	});
}, "CheckboxIndicator"));
var BUBBLE_INPUT_NAME$1 = "CheckboxBubbleInput";
var CheckboxBubbleInput = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name$4(function CheckboxBubbleInput2({ __scopeCheckbox, onClick, ...props }, forwardedRef) {
	const { control, userClick, checked, defaultChecked, required, disabled, name, value, form, bubbleInput, setBubbleInput } = useCheckboxContext(BUBBLE_INPUT_NAME$1, __scopeCheckbox);
	const composedRefs = useComposedRefs(forwardedRef, setBubbleInput);
	const controlSize = useSize(control);
	const shouldStopClickPropagationRef = React2.useRef(false);
	const prevCheckedRef = React2.useRef(checked);
	const handledUserClickRef = React2.useRef(userClick);
	const pendingUserClickRef = React2.useRef(null);
	React2.useEffect(() => {
		const input = bubbleInput;
		if (!input) return;
		const inputProto = window.HTMLInputElement.prototype;
		const setChecked = Object.getOwnPropertyDescriptor(inputProto, "checked").set;
		if (!setChecked) return;
		const checkedChanged = prevCheckedRef.current !== checked;
		prevCheckedRef.current = checked;
		const isNewUserClick = userClick !== null && userClick !== handledUserClickRef.current;
		handledUserClickRef.current = userClick;
		if (isNewUserClick) {
			pendingUserClickRef.current = checkedChanged ? null : userClick;
			if (checkedChanged) {
				input.indeterminate = isIndeterminate(checked);
				setChecked.call(input, isIndeterminate(checked) ? false : checked);
			}
			input.dispatchEvent(new Event("click", { bubbles: !userClick.hasConsumerStoppedPropagation }));
		} else if (checkedChanged) {
			const pendingUserClick = pendingUserClickRef.current;
			pendingUserClickRef.current = null;
			const isPendingUserChange = pendingUserClick?.requestedChecked === checked;
			shouldStopClickPropagationRef.current = true;
			input.indeterminate = isIndeterminate(checked);
			setChecked.call(input, isIndeterminate(checked) ? false : checked);
			input.dispatchEvent(new Event("click", { bubbles: !(isPendingUserChange && pendingUserClick.hasConsumerStoppedPropagation) }));
			shouldStopClickPropagationRef.current = false;
		}
	}, [
		bubbleInput,
		checked,
		userClick
	]);
	const defaultCheckedRef = React2.useRef(isIndeterminate(checked) ? false : checked);
	return /* @__PURE__ */ jsx(Primitive.input, {
		type: "checkbox",
		"aria-hidden": true,
		defaultChecked: defaultChecked ?? defaultCheckedRef.current,
		required,
		disabled,
		name,
		value,
		form,
		...props,
		tabIndex: -1,
		ref: composedRefs,
		onClick: composeEventHandlers(onClick, (event) => {
			if (shouldStopClickPropagationRef.current) event.stopPropagation();
		}),
		style: {
			...props.style,
			...controlSize,
			position: "absolute",
			pointerEvents: "none",
			opacity: 0,
			margin: 0,
			transform: "translateX(-100%)"
		}
	});
}, "CheckboxBubbleInput"));
function isFunction$1(value) {
	return typeof value === "function";
}
__name$4(isFunction$1, "isFunction");
function isIndeterminate(checked) {
	return checked === "indeterminate";
}
__name$4(isIndeterminate, "isIndeterminate");
function getState(checked) {
	return isIndeterminate(checked) ? "indeterminate" : checked ? "checked" : "unchecked";
}
__name$4(getState, "getState");
// ../../packages/ui/src/components/ui/checkbox.tsx
var Checkbox = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(Checkbox$1, {
	ref,
	className: cn("peer h-4 w-4 shrink-0 rounded-sm border border-primary ring-offset-background data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className),
	...props,
	children: /* @__PURE__ */ jsx(CheckboxIndicator, {
		className: cn("flex items-center justify-center text-current"),
		children: /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" })
	})
}));
Checkbox.displayName = Checkbox$1.displayName;
// ../../node_modules/.bun/@radix-ui+react-label@2.1.20+18c623ec1ec5e4c2/node_modules/@radix-ui/react-label/dist/index.mjs
var __defProp$3 = Object.defineProperty;
var __name$3 = (target, value) => __defProp$3(target, "name", {
	value,
	configurable: true
});
var Label$1 = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name$3(function Label2(props, forwardedRef) {
	return /* @__PURE__ */ jsx(Primitive.label, {
		...props,
		ref: forwardedRef,
		onMouseDown: (event) => {
			if (event.target.closest("button, input, select, textarea")) return;
			props.onMouseDown?.(event);
			if (!event.defaultPrevented && event.detail > 1) event.preventDefault();
		}
	});
}, "Label"));
// ../../packages/ui/src/components/ui/label.tsx
var labelVariants = cva("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70");
var Label = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(Label$1, {
	ref,
	className: cn(labelVariants(), className),
	...props
}));
Label.displayName = Label$1.displayName;
// ../../node_modules/.bun/@radix-ui+react-separator@1.2.3+18c623ec1ec5e4c2/node_modules/@radix-ui/react-separator/dist/index.mjs
var __defProp$2 = Object.defineProperty;
var __name$2 = (target, value) => __defProp$2(target, "name", {
	value,
	configurable: true
});
var Orientation$1 = {
	Horizontal: "horizontal",
	Vertical: "vertical"
};
var DEFAULT_ORIENTATION = Orientation$1.Horizontal;
var ORIENTATIONS = Object.values(Orientation$1);
var Separator$1 = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name$2(function Separator2(props, forwardedRef) {
	const { decorative, orientation: orientationProp = DEFAULT_ORIENTATION, ...domProps } = props;
	const orientation = isValidOrientation(orientationProp) ? orientationProp : DEFAULT_ORIENTATION;
	const ariaOrientation = orientation === Orientation$1.Vertical ? orientation : void 0;
	const semanticProps = decorative ? { role: "none" } : {
		"aria-orientation": ariaOrientation,
		role: "separator"
	};
	return /* @__PURE__ */ jsx(Primitive.div, {
		"data-orientation": orientation,
		...semanticProps,
		...domProps,
		ref: forwardedRef
	});
}, "Separator"));
function isValidOrientation(orientation) {
	return ORIENTATIONS.includes(orientation);
}
__name$2(isValidOrientation, "isValidOrientation");
// ../../packages/ui/src/components/ui/separator.tsx
var Separator = React2.forwardRef(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => /* @__PURE__ */ jsx(Separator$1, {
	ref,
	decorative,
	orientation,
	className: cn("shrink-0 bg-border", orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]", className),
	...props
}));
Separator.displayName = Separator$1.displayName;
// ../../packages/ui/src/components/ui/sheet.tsx
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetPortal = DialogPortal;
var SheetOverlay = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4  border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
	} },
	defaultVariants: { side: "right" }
});
var SheetContent = React2.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ jsxs(SheetPortal, { children: [/* @__PURE__ */ jsx(SheetOverlay, {}), /* @__PURE__ */ jsxs(DialogContent, {
	ref,
	className: cn(sheetVariants({ side }), className),
	...props,
	children: [children, /* @__PURE__ */ jsxs(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity data-[state=open]:bg-secondary hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
		children: [/* @__PURE__ */ jsx(X, { className: "h-4 w-4" }), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ jsx("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ jsx("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
// ../../node_modules/.bun/@radix-ui+utils@0.0.5+18c623ec1ec5e4c2/node_modules/@radix-ui/utils/dist/math.mjs
var __defProp$1 = Object.defineProperty;
var __name$1 = (target, value) => __defProp$1(target, "name", {
	value,
	configurable: true
});
function rectEquals(rect1, rect2) {
	return rect1.width === rect2.width && rect1.height === rect2.height && rect1.top === rect2.top && rect1.right === rect2.right && rect1.bottom === rect2.bottom && rect1.left === rect2.left;
}
__name$1(rectEquals, "rectEquals");
function clamp(value, [min, max]) {
	return Math.min(max, Math.max(min, value));
}
__name$1(clamp, "clamp");
// ../../node_modules/.bun/@radix-ui+react-slider@1.6.4+18c623ec1ec5e4c2/node_modules/@radix-ui/react-slider/dist/index.mjs
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var Orientation = {
	Vertical: "vertical",
	Horizontal: "horizontal"
};
var Direction = {
	LTR: "ltr",
	RTL: "rtl"
};
var PAGE_KEYS = ["PageUp", "PageDown"];
var ARROW_KEYS = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
];
var BACK_KEYS = {
	"from-left": [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	"from-right": [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowRight"
	],
	"from-bottom": [
		"Home",
		"PageDown",
		"ArrowDown",
		"ArrowLeft"
	],
	"from-top": [
		"Home",
		"PageDown",
		"ArrowUp",
		"ArrowLeft"
	]
};
var SLIDER_NAME = "Slider";
var [Collection, useCollection, createCollectionScope] = createCollection(SLIDER_NAME);
var [createSliderContext, createSliderScope] = createContextScope(SLIDER_NAME, [createCollectionScope]);
var [SliderProvider, useSliderContext] = createSliderContext(SLIDER_NAME);
var Slider$1 = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function Slider2(props, forwardedRef) {
	const { name, min = 0, max = 100, step = 1, orientation = Orientation.Horizontal, disabled = false, minStepsBetweenThumbs = 0, preserveThumbOrder = false, defaultValue = [min], value, onValueChange = /* @__PURE__ */ __name(() => {}, "onValueChange"), onValueCommit = /* @__PURE__ */ __name(() => {}, "onValueCommit"), inverted = false, form, ...sliderProps } = props;
	const thumbRefs = React2.useRef(/* @__PURE__ */ new Set());
	const valueIndexToChangeRef = React2.useRef(0);
	const isKeyboardInteractionRef = React2.useRef(false);
	const [userRequestedValues, setUserRequestedValues] = React2.useState(null);
	const SliderOrientation = orientation === Orientation.Horizontal ? SliderHorizontal : SliderVertical;
	const [control, setControl] = React2.useState(null);
	const composedRefs = useComposedRefs(forwardedRef, setControl);
	const [values = [], setValues] = useControllableState({
		prop: value,
		defaultProp: defaultValue,
		onChange: /* @__PURE__ */ __name((value2) => {
			[...thumbRefs.current][valueIndexToChangeRef.current]?.focus({
				preventScroll: true,
				focusVisible: isKeyboardInteractionRef.current
			});
			isKeyboardInteractionRef.current = false;
			onValueChange(value2);
		}, "onChange")
	});
	const valuesBeforeSlideStartRef = React2.useRef(values);
	const initialValuesRef = React2.useRef(values);
	React2.useEffect(() => {
		const associatedForm = form ? control?.ownerDocument.getElementById(form) : control?.closest("form");
		if (associatedForm instanceof HTMLFormElement) {
			const reset = /* @__PURE__ */ __name(() => setValues(initialValuesRef.current), "reset");
			associatedForm.addEventListener("reset", reset);
			return () => associatedForm.removeEventListener("reset", reset);
		}
	}, [
		control,
		form,
		setValues
	]);
	function handleSlideStart(value2) {
		updateValues(value2, getClosestValueIndex(values, value2));
	}
	__name(handleSlideStart, "handleSlideStart");
	function handleSlideMove(value2) {
		updateValues(value2, valueIndexToChangeRef.current);
	}
	__name(handleSlideMove, "handleSlideMove");
	function handleSlideEnd() {
		if (String(values) !== String(valuesBeforeSlideStartRef.current)) onValueCommit(values);
	}
	__name(handleSlideEnd, "handleSlideEnd");
	function updateValues(value2, atIndex, { commit } = { commit: false }) {
		const decimalCount = getDecimalCount(step);
		const nextValue = clamp(roundValue(Math.round((value2 - min) / step) * step + min, decimalCount), [min, max]);
		const minStepsDistance = minStepsBetweenThumbs * step;
		function getNextValues(prevValues) {
			const constrainedValue = preserveThumbOrder ? clamp(nextValue, [prevValues[atIndex - 1] === void 0 ? min : prevValues[atIndex - 1] + minStepsDistance, prevValues[atIndex + 1] === void 0 ? max : prevValues[atIndex + 1] - minStepsDistance]) : nextValue;
			const nextValues = getNextSortedValues(prevValues, constrainedValue, atIndex);
			if (!hasMinStepsBetweenValues(nextValues, minStepsDistance)) return null;
			return {
				nextValues,
				changedIndex: preserveThumbOrder ? atIndex : nextValues.indexOf(constrainedValue),
				hasChanged: String(nextValues) !== String(prevValues)
			};
		}
		__name(getNextValues, "getNextValues");
		const requested = getNextValues(values);
		if (requested?.hasChanged) setUserRequestedValues(requested.nextValues);
		setValues((prevValues = []) => {
			const next = getNextValues(prevValues);
			if (!next) return prevValues;
			valueIndexToChangeRef.current = next.changedIndex;
			if (next.hasChanged && commit) onValueCommit(next.nextValues);
			return next.hasChanged ? next.nextValues : prevValues;
		});
	}
	__name(updateValues, "updateValues");
	return /* @__PURE__ */ jsx(SliderProvider, {
		scope: props.__scopeSlider,
		name,
		disabled,
		min,
		max,
		valueIndexToChangeRef,
		thumbs: thumbRefs.current,
		values,
		orientation,
		form,
		userRequestedValues,
		children: /* @__PURE__ */ jsx(Collection.Provider, {
			scope: props.__scopeSlider,
			children: /* @__PURE__ */ jsx(Collection.Slot, {
				scope: props.__scopeSlider,
				children: /* @__PURE__ */ jsx(SliderOrientation, {
					"aria-disabled": disabled || void 0,
					"data-disabled": disabled ? "" : void 0,
					...sliderProps,
					ref: composedRefs,
					onPointerDown: composeEventHandlers(sliderProps.onPointerDown, () => {
						if (!disabled) {
							valuesBeforeSlideStartRef.current = values;
							isKeyboardInteractionRef.current = false;
						}
					}),
					min,
					max,
					inverted,
					onSlideStart: disabled ? void 0 : handleSlideStart,
					onSlideMove: disabled ? void 0 : handleSlideMove,
					onSlideEnd: disabled ? void 0 : handleSlideEnd,
					onHomeKeyDown: () => {
						if (!disabled) {
							isKeyboardInteractionRef.current = true;
							updateValues(min, 0, { commit: true });
						}
					},
					onEndKeyDown: () => {
						if (!disabled) {
							isKeyboardInteractionRef.current = true;
							updateValues(max, values.length - 1, { commit: true });
						}
					},
					onStepKeyDown: ({ event, direction: stepDirection }) => {
						if (!disabled) {
							isKeyboardInteractionRef.current = true;
							const multiplier = PAGE_KEYS.includes(event.key) || event.shiftKey && ARROW_KEYS.includes(event.key) ? 10 : 1;
							const atIndex = valueIndexToChangeRef.current;
							updateValues(getNextStepValue(values[atIndex], {
								min,
								step,
								direction: stepDirection,
								multiplier
							}), atIndex, { commit: true });
						}
					}
				})
			})
		})
	});
}, "Slider"));
var [SliderOrientationProvider, useSliderOrientationContext] = createSliderContext(SLIDER_NAME, {
	startEdge: "left",
	endEdge: "right",
	size: "width",
	direction: 1
});
var SliderHorizontal = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderHorizontal2(props, forwardedRef) {
	const { min, max, dir, inverted, onSlideStart, onSlideMove, onSlideEnd, onStepKeyDown, ...sliderProps } = props;
	const [slider, setSlider] = React2.useState(null);
	const composedRefs = useComposedRefs(forwardedRef, setSlider);
	const rectRef = React2.useRef(void 0);
	const direction = useDirection(dir);
	const isDirectionLTR = direction === Direction.LTR;
	const isSlidingFromLeft = isDirectionLTR && !inverted || !isDirectionLTR && inverted;
	function getValueFromPointer(pointerPosition) {
		const rect = rectRef.current || slider.getBoundingClientRect();
		const value = linearScale([0, rect.width], isSlidingFromLeft ? [min, max] : [max, min]);
		rectRef.current = rect;
		return value(pointerPosition - rect.left);
	}
	__name(getValueFromPointer, "getValueFromPointer");
	return /* @__PURE__ */ jsx(SliderOrientationProvider, {
		scope: props.__scopeSlider,
		startEdge: isSlidingFromLeft ? "left" : "right",
		endEdge: isSlidingFromLeft ? "right" : "left",
		direction: isSlidingFromLeft ? 1 : -1,
		size: "width",
		children: /* @__PURE__ */ jsx(SliderImpl, {
			dir: direction,
			"data-orientation": "horizontal",
			...sliderProps,
			ref: composedRefs,
			style: {
				...sliderProps.style,
				"--radix-slider-thumb-transform": "translateX(-50%)"
			},
			onSlideStart: (event) => {
				const value = getValueFromPointer(event.clientX);
				onSlideStart?.(value);
			},
			onSlideMove: (event) => {
				const value = getValueFromPointer(event.clientX);
				onSlideMove?.(value);
			},
			onSlideEnd: () => {
				rectRef.current = void 0;
				onSlideEnd?.();
			},
			onStepKeyDown: (event) => {
				const isBackKey = BACK_KEYS[isSlidingFromLeft ? "from-left" : "from-right"].includes(event.key);
				onStepKeyDown?.({
					event,
					direction: isBackKey ? -1 : 1
				});
			}
		})
	});
}, "SliderHorizontal"));
var SliderVertical = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderVertical2(props, forwardedRef) {
	const { min, max, inverted, onSlideStart, onSlideMove, onSlideEnd, onStepKeyDown, ...sliderProps } = props;
	const sliderRef = React2.useRef(null);
	const ref = useComposedRefs(forwardedRef, sliderRef);
	const rectRef = React2.useRef(void 0);
	const isSlidingFromBottom = !inverted;
	function getValueFromPointer(pointerPosition) {
		const rect = rectRef.current || sliderRef.current.getBoundingClientRect();
		const value = linearScale([0, rect.height], isSlidingFromBottom ? [max, min] : [min, max]);
		rectRef.current = rect;
		return value(pointerPosition - rect.top);
	}
	__name(getValueFromPointer, "getValueFromPointer");
	return /* @__PURE__ */ jsx(SliderOrientationProvider, {
		scope: props.__scopeSlider,
		startEdge: isSlidingFromBottom ? "bottom" : "top",
		endEdge: isSlidingFromBottom ? "top" : "bottom",
		size: "height",
		direction: isSlidingFromBottom ? 1 : -1,
		children: /* @__PURE__ */ jsx(SliderImpl, {
			"data-orientation": "vertical",
			...sliderProps,
			ref,
			style: {
				...sliderProps.style,
				"--radix-slider-thumb-transform": "translateY(50%)"
			},
			onSlideStart: (event) => {
				const value = getValueFromPointer(event.clientY);
				onSlideStart?.(value);
			},
			onSlideMove: (event) => {
				const value = getValueFromPointer(event.clientY);
				onSlideMove?.(value);
			},
			onSlideEnd: () => {
				rectRef.current = void 0;
				onSlideEnd?.();
			},
			onStepKeyDown: (event) => {
				const isBackKey = BACK_KEYS[isSlidingFromBottom ? "from-bottom" : "from-top"].includes(event.key);
				onStepKeyDown?.({
					event,
					direction: isBackKey ? -1 : 1
				});
			}
		})
	});
}, "SliderVertical"));
var SliderImpl = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderImpl2(props, forwardedRef) {
	const { __scopeSlider, onSlideStart, onSlideMove, onSlideEnd, onHomeKeyDown, onEndKeyDown, onStepKeyDown, ...sliderProps } = props;
	const context = useSliderContext(SLIDER_NAME, __scopeSlider);
	return /* @__PURE__ */ jsx(Primitive.span, {
		...sliderProps,
		ref: forwardedRef,
		onKeyDown: composeEventHandlers(props.onKeyDown, (event) => {
			if (event.key === "Home") {
				onHomeKeyDown(event);
				event.preventDefault();
			} else if (event.key === "End") {
				onEndKeyDown(event);
				event.preventDefault();
			} else if (PAGE_KEYS.concat(ARROW_KEYS).includes(event.key)) {
				onStepKeyDown(event);
				event.preventDefault();
			}
		}),
		onPointerDown: composeEventHandlers(props.onPointerDown, (event) => {
			const target = event.target;
			target.setPointerCapture(event.pointerId);
			event.preventDefault();
			if (context.thumbs.has(target)) target.focus({
				preventScroll: true,
				focusVisible: false
			});
			else onSlideStart(event);
		}),
		onPointerMove: composeEventHandlers(props.onPointerMove, (event) => {
			if (event.target.hasPointerCapture(event.pointerId)) onSlideMove(event);
		}),
		onPointerUp: composeEventHandlers(props.onPointerUp, (event) => {
			const target = event.target;
			if (target.hasPointerCapture(event.pointerId)) {
				target.releasePointerCapture(event.pointerId);
				onSlideEnd(event);
			}
		})
	});
}, "SliderImpl"));
var TRACK_NAME = "SliderTrack";
var SliderTrack = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderTrack2(props, forwardedRef) {
	const { __scopeSlider, ...trackProps } = props;
	const context = useSliderContext(TRACK_NAME, __scopeSlider);
	return /* @__PURE__ */ jsx(Primitive.span, {
		"data-disabled": context.disabled ? "" : void 0,
		"data-orientation": context.orientation,
		...trackProps,
		ref: forwardedRef
	});
}, "SliderTrack"));
var RANGE_NAME = "SliderRange";
var SliderRange = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderRange2(props, forwardedRef) {
	const { __scopeSlider, ...rangeProps } = props;
	const context = useSliderContext(RANGE_NAME, __scopeSlider);
	const orientation = useSliderOrientationContext(RANGE_NAME, __scopeSlider);
	const ref = React2.useRef(null);
	const composedRefs = useComposedRefs(forwardedRef, ref);
	const valuesCount = context.values.length;
	const percentages = context.values.map((value) => convertValueToPercentage(value, context.min, context.max));
	const offsetStart = valuesCount > 1 ? Math.min(...percentages) : 0;
	const offsetEnd = 100 - Math.max(...percentages);
	return /* @__PURE__ */ jsx(Primitive.span, {
		"data-orientation": context.orientation,
		"data-disabled": context.disabled ? "" : void 0,
		...rangeProps,
		ref: composedRefs,
		style: {
			...props.style,
			[orientation.startEdge]: offsetStart + "%",
			[orientation.endEdge]: offsetEnd + "%"
		}
	});
}, "SliderRange"));
var [SliderThumbContextProvider, useSliderThumbContext] = createSliderContext("SliderThumb");
var THUMB_PROVIDER_NAME = "SliderThumbProvider";
function SliderThumbProvider(props) {
	const { __scopeSlider, name, children, internal_do_not_use_render } = props;
	const context = useSliderContext(THUMB_PROVIDER_NAME, __scopeSlider);
	const getItems = useCollection(__scopeSlider);
	const [thumb, setThumb] = React2.useState(null);
	const index = React2.useMemo(() => thumb ? getItems().findIndex((item) => item.ref.current === thumb) : -1, [getItems, thumb]);
	const size = useSize(thumb);
	const isFormControl = thumb ? !!context.form || !!thumb.closest("form") : true;
	const value = context.values[index];
	const resolvedName = name ?? (context.name ? context.name + (context.values.length > 1 ? "[]" : "") : void 0);
	const percent = value === void 0 ? 0 : convertValueToPercentage(value, context.min, context.max);
	React2.useEffect(() => {
		if (thumb) {
			context.thumbs.add(thumb);
			return () => {
				context.thumbs.delete(thumb);
			};
		}
	}, [thumb, context.thumbs]);
	const thumbContext = {
		value,
		name: resolvedName,
		form: context.form,
		isFormControl,
		index,
		thumb,
		onThumbChange: setThumb,
		percent,
		size
	};
	return /* @__PURE__ */ jsx(SliderThumbContextProvider, {
		scope: __scopeSlider,
		...thumbContext,
		children: isFunction(internal_do_not_use_render) ? internal_do_not_use_render(thumbContext) : children
	});
}
__name(SliderThumbProvider, "SliderThumbProvider");
var THUMB_TRIGGER_NAME = "SliderThumbTrigger";
var SliderThumbTrigger = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderThumbTrigger2(props, forwardedRef) {
	const { __scopeSlider, ...thumbProps } = props;
	const context = useSliderContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const orientation = useSliderOrientationContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const { index, value, percent, size, onThumbChange } = useSliderThumbContext(THUMB_TRIGGER_NAME, __scopeSlider);
	const composedRefs = useComposedRefs(forwardedRef, onThumbChange);
	const label = getLabel(index, context.values.length);
	const orientationSize = size?.[orientation.size];
	const thumbInBoundsOffset = orientationSize ? getThumbInBoundsOffset(orientationSize, percent, orientation.direction) : 0;
	return /* @__PURE__ */ jsx("span", {
		style: {
			transform: "var(--radix-slider-thumb-transform)",
			position: "absolute",
			[orientation.startEdge]: `calc(${percent}% + ${thumbInBoundsOffset}px)`
		},
		children: /* @__PURE__ */ jsx(Collection.ItemSlot, {
			scope: __scopeSlider,
			children: /* @__PURE__ */ jsx(Primitive.span, {
				role: "slider",
				"aria-label": props["aria-label"] || label,
				"aria-valuemin": context.min,
				"aria-valuenow": value,
				"aria-valuemax": context.max,
				"aria-orientation": context.orientation,
				"data-orientation": context.orientation,
				"data-disabled": context.disabled ? "" : void 0,
				tabIndex: context.disabled ? void 0 : 0,
				...thumbProps,
				ref: composedRefs,
				style: value === void 0 ? { display: "none" } : props.style,
				onFocus: composeEventHandlers(props.onFocus, () => {
					context.valueIndexToChangeRef.current = index;
				})
			})
		})
	});
}, "SliderThumbTrigger"));
var SliderThumb = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderThumb2(props, forwardedRef) {
	const { __scopeSlider, name, ...thumbProps } = props;
	return /* @__PURE__ */ jsx(SliderThumbProvider, {
		__scopeSlider,
		name,
		internal_do_not_use_render: ({ index, isFormControl }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(SliderThumbTrigger, {
			...thumbProps,
			ref: forwardedRef,
			__scopeSlider
		}), isFormControl ? /* @__PURE__ */ jsx(SliderBubbleInput, { __scopeSlider }, index) : null] })
	});
}, "SliderThumb"));
var BUBBLE_INPUT_NAME = "SliderBubbleInput";
var SliderBubbleInput = /* @__PURE__ */ React2.forwardRef(/* @__PURE__ */ __name(function SliderBubbleInput2({ __scopeSlider, onInput, ...props }, forwardedRef) {
	const { index, value, name, form } = useSliderThumbContext(BUBBLE_INPUT_NAME, __scopeSlider);
	const { userRequestedValues } = useSliderContext(BUBBLE_INPUT_NAME, __scopeSlider);
	const ref = React2.useRef(null);
	const composedRefs = useComposedRefs(ref, forwardedRef);
	const shouldStopInputPropagationRef = React2.useRef(false);
	const prevValueRef = React2.useRef(value);
	const handledUserRequestedValuesRef = React2.useRef(userRequestedValues);
	const prevUserRequestedValuesRef = React2.useRef(userRequestedValues);
	React2.useEffect(() => {
		const input = ref.current;
		if (!input) return;
		const inputProto = window.HTMLInputElement.prototype;
		const setValue = Object.getOwnPropertyDescriptor(inputProto, "value").set;
		const prevValue = prevValueRef.current;
		const valueChanged = prevValue !== value;
		prevValueRef.current = value;
		const isUserRequestFromThisRender = userRequestedValues !== prevUserRequestedValuesRef.current;
		prevUserRequestedValuesRef.current = userRequestedValues;
		if (valueChanged && setValue) {
			const hasUnhandledUserRequest = userRequestedValues !== handledUserRequestedValuesRef.current;
			handledUserRequestedValuesRef.current = userRequestedValues;
			const requestedValue = userRequestedValues?.[index];
			shouldStopInputPropagationRef.current = !(hasUnhandledUserRequest && (isUserRequestFromThisRender && requestedValue !== prevValue || requestedValue === value));
			const event = new Event("input", { bubbles: true });
			setValue.call(input, value);
			input.dispatchEvent(event);
			shouldStopInputPropagationRef.current = false;
		}
	}, [
		index,
		value,
		userRequestedValues
	]);
	return /* @__PURE__ */ jsx(Primitive.input, {
		style: { display: "none" },
		name,
		form,
		...props,
		ref: composedRefs,
		defaultValue: value,
		onInput: composeEventHandlers(onInput, (event) => {
			if (shouldStopInputPropagationRef.current) event.stopPropagation();
		})
	});
}, "SliderBubbleInput"));
function getNextSortedValues(prevValues = [], nextValue, atIndex) {
	const nextValues = [...prevValues];
	nextValues[atIndex] = nextValue;
	return nextValues.sort((a, b) => a - b);
}
__name(getNextSortedValues, "getNextSortedValues");
function convertValueToPercentage(value, min, max) {
	return clamp(100 / (max - min) * (value - min), [0, 100]);
}
__name(convertValueToPercentage, "convertValueToPercentage");
function getLabel(index, totalValues) {
	if (totalValues > 2) return `Value ${index + 1} of ${totalValues}`;
	else if (totalValues === 2) return ["Minimum", "Maximum"][index];
	else return;
}
__name(getLabel, "getLabel");
function getClosestValueIndex(values, nextValue) {
	if (values.length === 1) return 0;
	const distances = values.map((value) => Math.abs(value - nextValue));
	const closestDistance = Math.min(...distances);
	return distances.indexOf(closestDistance);
}
__name(getClosestValueIndex, "getClosestValueIndex");
function getThumbInBoundsOffset(width, left, direction) {
	const halfWidth = width / 2;
	return (halfWidth - linearScale([0, 50], [0, halfWidth])(left) * direction) * direction;
}
__name(getThumbInBoundsOffset, "getThumbInBoundsOffset");
function getStepsBetweenValues(values) {
	return values.slice(0, -1).map((value, index) => values[index + 1] - value);
}
__name(getStepsBetweenValues, "getStepsBetweenValues");
function hasMinStepsBetweenValues(values, minStepsBetweenValues) {
	if (minStepsBetweenValues > 0) {
		const stepsBetweenValues = getStepsBetweenValues(values);
		return Math.min(...stepsBetweenValues) >= minStepsBetweenValues;
	}
	return true;
}
__name(hasMinStepsBetweenValues, "hasMinStepsBetweenValues");
function linearScale(input, output) {
	return (value) => {
		if (input[0] === input[1] || output[0] === output[1]) return output[0];
		const ratio = (output[1] - output[0]) / (input[1] - input[0]);
		return output[0] + ratio * (value - input[0]);
	};
}
__name(linearScale, "linearScale");
function getDecimalCount(value) {
	if (!Number.isFinite(value)) return 0;
	const str = value.toString();
	if (str.includes("e")) {
		const [coefficient, exponent] = str.split("e");
		const decimalPart2 = coefficient.split(".")[1] || "";
		const exponentNum = Number(exponent);
		return Math.max(0, decimalPart2.length - exponentNum);
	}
	const decimalPart = str.split(".")[1];
	return decimalPart ? decimalPart.length : 0;
}
__name(getDecimalCount, "getDecimalCount");
function roundValue(value, decimalCount) {
	const rounder = Math.pow(10, decimalCount);
	return Math.round(value * rounder) / rounder;
}
__name(roundValue, "roundValue");
function getNextStepValue(value, { min, step, direction, multiplier }) {
	const decimalCount = getDecimalCount(step);
	const stepsFromMin = (value - min) / step;
	const nearestSteps = Math.round(stepsFromMin);
	const isAligned = roundValue(nearestSteps * step + min, decimalCount) === roundValue(value, decimalCount);
	let nextSteps;
	if (isAligned) nextSteps = nearestSteps + multiplier * direction;
	else if (direction > 0) nextSteps = Math.ceil(stepsFromMin);
	else nextSteps = Math.floor(stepsFromMin);
	return roundValue(nextSteps * step + min, decimalCount);
}
__name(getNextStepValue, "getNextStepValue");
function isFunction(value) {
	return typeof value === "function";
}
__name(isFunction, "isFunction");
// ../../packages/ui/src/components/ui/slider.tsx
var Slider = React2.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxs(Slider$1, {
	ref,
	className: cn("relative flex w-full touch-none select-none items-center", className),
	...props,
	children: [
		/* @__PURE__ */ jsx(SliderTrack, {
			className: "relative h-2 w-full grow overflow-hidden rounded-full bg-secondary",
			children: /* @__PURE__ */ jsx(SliderRange, { className: "absolute h-full bg-primary" })
		}),
		/* @__PURE__ */ jsx(SliderThumb, { className: "block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" }),
		/* @__PURE__ */ jsx(SliderThumb, { className: "block h-5 w-5 rounded-full border-2 border-primary bg-background ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50" })
	]
}));
Slider.displayName = Slider$1.displayName;
// ../../packages/linea-shared/src/category.tsx
function CategoryHeader({ category, LinkComponent }) {
	const capitalizedCategory = category.charAt(0).toUpperCase() + category.slice(1);
	return /* @__PURE__ */ jsxs("section", {
		className: "w-full px-6 mb-8",
		children: [/* @__PURE__ */ jsx("div", {
			className: "mb-6",
			children: /* @__PURE__ */ jsx(Breadcrumb, { children: /* @__PURE__ */ jsxs(BreadcrumbList, { children: [
				/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbLink, {
					asChild: true,
					children: /* @__PURE__ */ jsx(LinkComponent, {
						route: { path: "/" },
						children: "Home"
					})
				}) }),
				/* @__PURE__ */ jsx(BreadcrumbSeparator, {}),
				/* @__PURE__ */ jsx(BreadcrumbItem, { children: /* @__PURE__ */ jsx(BreadcrumbPage, { children: capitalizedCategory }) })
			] }) })
		}), /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("h1", {
			className: "text-3xl md:text-4xl font-light text-foreground",
			children: capitalizedCategory
		}) })]
	});
}
var FILTER_LABELS = {
	"categories.name": "Category",
	"attribute.metal": "Metal",
	"attribute.material": "Material"
};
var RATING_OPTIONS = [
	4,
	3,
	2,
	1
];
function FilterSortBar({ filtersOpen, setFiltersOpen, itemCount, currency, baseFacetDistribution, baseFacetStats, facetDistribution, filters, onFiltersChange }) {
	const priceStats = baseFacetStats["pricing.selling_price"];
	const priceFilter = filters.price_range;
	const [priceRange, setPriceRange] = useState([priceFilter?.min ?? priceStats?.min ?? 0, priceFilter?.max ?? priceStats?.max ?? 0]);
	const pMin = priceStats?.min;
	const pMax = priceStats?.max;
	const fMin = priceFilter?.min;
	const fMax = priceFilter?.max;
	useEffect(() => {
		if (pMin != null && pMax != null) setPriceRange([fMin ?? pMin, fMax ?? pMax]);
	}, [
		pMin,
		pMax,
		fMin,
		fMax
	]);
	const isChecked = (facetKey, value) => {
		const current = filters[facetKey];
		if (!Array.isArray(current)) return false;
		return current.includes(value);
	};
	const toggleFilter = (facetKey, value) => {
		const current = filters[facetKey] || [];
		const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
		const updated = { ...filters };
		if (next.length === 0) delete updated[facetKey];
		else updated[facetKey] = next;
		onFiltersChange(updated);
	};
	const applyPriceRange = useCallback((range) => {
		const updated = { ...filters };
		if (priceStats && range[0] === priceStats.min && range[1] === priceStats.max) delete updated.price_range;
		else updated.price_range = {
			min: range[0],
			max: range[1]
		};
		onFiltersChange(updated);
	}, [
		filters,
		priceStats,
		onFiltersChange
	]);
	const minRating = filters.min_rating;
	const setMinRating = (rating) => {
		const updated = { ...filters };
		if (minRating === rating) delete updated.min_rating;
		else updated.min_rating = rating;
		onFiltersChange(updated);
	};
	const hasActiveFilters = Object.keys(filters).length > 0;
	const checkboxFacets = [
		"categories.name",
		"attribute.metal",
		"attribute.material"
	].filter((key) => {
		const values = baseFacetDistribution[key];
		return values && Object.keys(values).length > 0;
	});
	return /* @__PURE__ */ jsx("section", {
		className: "w-full px-6 mb-8 border-b border-border pb-4",
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex justify-between items-center",
			children: [/* @__PURE__ */ jsxs("p", {
				className: "text-sm font-light text-muted-foreground",
				children: [itemCount, " items"]
			}), /* @__PURE__ */ jsx("div", {
				className: "flex items-center gap-4",
				children: /* @__PURE__ */ jsxs(Sheet, {
					open: filtersOpen,
					onOpenChange: setFiltersOpen,
					children: [/* @__PURE__ */ jsx(SheetTrigger, {
						asChild: true,
						children: /* @__PURE__ */ jsxs(Button, {
							variant: "ghost",
							size: "sm",
							className: "font-light hover:bg-transparent",
							children: ["Filters", hasActiveFilters ? " *" : ""]
						})
					}), /* @__PURE__ */ jsxs(SheetContent, {
						side: "right",
						className: "w-80 bg-background border-none shadow-none flex flex-col",
						children: [/* @__PURE__ */ jsx(SheetHeader, {
							className: "border-b border-border pb-4",
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between",
								children: [/* @__PURE__ */ jsx(SheetTitle, {
									className: "text-lg font-light",
									children: "Filters"
								}), hasActiveFilters && /* @__PURE__ */ jsx(Button, {
									variant: "ghost",
									size: "sm",
									className: "hover:bg-transparent hover:underline font-light",
									onClick: () => onFiltersChange({}),
									children: "Clear All"
								})]
							})
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex-1 overflow-y-auto space-y-8 py-6",
							children: [
								priceStats && priceStats.min < priceStats.max && /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-sm font-light mb-4 text-foreground",
										children: "Price"
									}),
									/* @__PURE__ */ jsx(Slider, {
										min: priceStats.min,
										max: priceStats.max,
										step: 1e3,
										value: priceRange,
										onValueChange: (val) => setPriceRange(val),
										onValueCommit: (val) => applyPriceRange(val),
										className: "mb-3"
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex justify-between text-xs font-light text-muted-foreground",
										children: [/* @__PURE__ */ jsx("span", { children: formatPrice(priceRange[0], currency) }), /* @__PURE__ */ jsx("span", { children: formatPrice(priceRange[1], currency) })]
									})
								] }),
								checkboxFacets.map((facetKey, idx) => {
									const baseValues = baseFacetDistribution[facetKey];
									const liveValues = facetDistribution[facetKey] ?? {};
									const showSeparator = idx > 0 || priceStats && priceStats.min < priceStats.max;
									return /* @__PURE__ */ jsxs("div", { children: [
										showSeparator && /* @__PURE__ */ jsx(Separator, { className: "border-border mb-8" }),
										/* @__PURE__ */ jsx("h3", {
											className: "text-sm font-light mb-4 text-foreground",
											children: FILTER_LABELS[facetKey] ?? facetKey
										}),
										/* @__PURE__ */ jsx("div", {
											className: "space-y-3",
											children: Object.entries(baseValues).map(([value]) => {
												const count = liveValues[value] ?? 0;
												const disabled = count === 0 && !isChecked(facetKey, value);
												return /* @__PURE__ */ jsxs("div", {
													className: "flex items-center space-x-3",
													children: [/* @__PURE__ */ jsx(Checkbox, {
														id: `${facetKey}-${value}`,
														checked: isChecked(facetKey, value),
														onCheckedChange: () => toggleFilter(facetKey, value),
														disabled,
														className: "border-border data-[state=checked]:bg-foreground data-[state=checked]:border-foreground"
													}), /* @__PURE__ */ jsxs(Label, {
														htmlFor: `${facetKey}-${value}`,
														className: `text-sm font-light cursor-pointer ${disabled ? "text-muted-foreground/50" : "text-foreground"}`,
														children: [
															value,
															" (",
															count,
															")"
														]
													})]
												}, value);
											})
										})
									] }, facetKey);
								}),
								baseFacetDistribution.rating && /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx(Separator, { className: "border-border mb-8" }),
									/* @__PURE__ */ jsx("h3", {
										className: "text-sm font-light mb-4 text-foreground",
										children: "Rating"
									}),
									/* @__PURE__ */ jsx("div", {
										className: "space-y-3",
										children: RATING_OPTIONS.map((rating) => {
											const liveRatings = facetDistribution.rating ?? {};
											const count = Object.entries(liveRatings).reduce((sum, [r, c]) => Number(r) >= rating ? sum + c : sum, 0);
											return /* @__PURE__ */ jsxs("button", {
												type: "button",
												onClick: () => setMinRating(rating),
												className: `flex items-center gap-2 text-sm font-light ${minRating === rating ? "text-foreground" : "text-muted-foreground"}`,
												children: [/* @__PURE__ */ jsxs("span", {
													className: minRating === rating ? "text-amber-500" : "text-muted-foreground/50",
													children: ["★".repeat(rating), "☆".repeat(5 - rating)]
												}), /* @__PURE__ */ jsxs("span", { children: [
													"& up (",
													count,
													")"
												] })]
											}, rating);
										})
									})
								] })
							]
						})]
					})]
				})
			})]
		})
	});
}
function getPageNumbers(totalPages, currentPage) {
	if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
	const pages = [1];
	if (currentPage > 3) pages.push({
		type: "ellipsis",
		id: "start"
	});
	const start = Math.max(2, currentPage - 1);
	const end = Math.min(totalPages - 1, currentPage + 1);
	for (let i = start; i <= end; i++) pages.push(i);
	if (currentPage < totalPages - 2) pages.push({
		type: "ellipsis",
		id: "end"
	});
	pages.push(totalPages);
	return pages;
}
function Pagination({ pagination, onPageChange }) {
	const currentPage = pagination.next_page ? pagination.next_page - 1 : pagination.total_pages;
	const pages = getPageNumbers(pagination.total_pages, currentPage);
	return /* @__PURE__ */ jsx("section", {
		className: "w-full px-6 py-8",
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex justify-start items-center gap-2",
			children: [
				/* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					className: "p-2 hover:bg-transparent hover:opacity-50 disabled:opacity-30 -ml-2",
					disabled: !pagination.previous_page,
					onClick: () => pagination.previous_page && onPageChange(pagination.previous_page),
					children: /* @__PURE__ */ jsx(ChevronLeft, { className: "h-4 w-4" })
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex items-center gap-1",
					children: pages.map((page) => typeof page === "object" ? /* @__PURE__ */ jsx("span", {
						className: "mx-2 text-sm font-light text-muted-foreground",
						children: "..."
					}, `ellipsis-${page.id}`) : /* @__PURE__ */ jsx(Button, {
						variant: "ghost",
						size: "sm",
						className: `min-w-8 h-8 hover:bg-transparent hover:underline text-sm ${page === currentPage ? "underline font-normal" : "font-light"}`,
						onClick: () => onPageChange(page),
						children: page
					}, page))
				}),
				/* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					className: "p-2 hover:bg-transparent hover:opacity-50 disabled:opacity-30",
					disabled: !pagination.next_page,
					onClick: () => pagination.next_page && onPageChange(pagination.next_page),
					children: /* @__PURE__ */ jsx(ChevronRight, { className: "h-4 w-4" })
				})
			]
		})
	});
}
function ProductGrid$1({ skus, isLoading, pagination, onPageChange, LinkComponent, isInWishlist, onToggleWishlist }) {
	if (isLoading) return /* @__PURE__ */ jsx("section", {
		className: "w-full px-6 mb-16",
		children: /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6",
			children: [
				"s1",
				"s2",
				"s3",
				"s4",
				"s5",
				"s6",
				"s7",
				"s8"
			].map((id) => /* @__PURE__ */ jsxs("div", { children: [
				/* @__PURE__ */ jsx("div", { className: "aspect-square bg-muted/20 animate-pulse mb-3" }),
				/* @__PURE__ */ jsx("div", { className: "h-4 w-20 bg-muted/20 animate-pulse mb-1" }),
				/* @__PURE__ */ jsx("div", { className: "h-4 w-32 bg-muted/20 animate-pulse" })
			] }, id))
		})
	});
	if (skus.length === 0) return /* @__PURE__ */ jsx("section", {
		className: "w-full px-6 mb-16",
		children: /* @__PURE__ */ jsx("p", {
			className: "text-sm font-light text-muted-foreground py-12 text-center",
			children: "No products found."
		})
	});
	return /* @__PURE__ */ jsxs("section", {
		className: "w-full px-6 mb-16",
		children: [/* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6",
			children: skus.map((item) => /* @__PURE__ */ jsx(LinkComponent, {
				route: {
					path: `/product/${item.product_slug ?? item.product_id}`,
					search: item.variant_slug ? { variant: item.variant_slug } : void 0
				},
				children: /* @__PURE__ */ jsx(Card, {
					className: "border-none shadow-none bg-transparent group cursor-pointer",
					children: /* @__PURE__ */ jsxs(CardContent, {
						className: "p-0",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "aspect-square mb-3 overflow-hidden bg-muted/10 relative",
							children: [
								/* @__PURE__ */ jsx(StorefrontImage, {
									image: item.images?.[0],
									alt: item.images?.[0]?.alternate_text || item.product_name,
									variant: "standard",
									width: 400,
									height: 400,
									className: "w-full h-full object-cover transition-all duration-300 group-hover:opacity-0"
								}),
								/* @__PURE__ */ jsx(StorefrontImage, {
									image: item.images?.[1] || item.images?.[0],
									alt: `${item.product_name} alternate`,
									variant: "standard",
									width: 400,
									height: 400,
									className: "absolute inset-0 w-full h-full object-cover transition-all duration-300 opacity-0 group-hover:opacity-100"
								}),
								/* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-black/[0.03]" }),
								/* @__PURE__ */ jsx(WishlistButton, {
									active: isInWishlist(item.product_id, item.variant_id),
									onClick: (e) => {
										e.preventDefault();
										e.stopPropagation();
										onToggleWishlist(item.product_id, item.variant_id);
									}
								})
							]
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-light text-foreground",
								children: item.categories?.[0]?.name
							}), /* @__PURE__ */ jsxs("div", {
								className: "flex justify-between items-center",
								children: [/* @__PURE__ */ jsx("h3", {
									className: "text-sm font-medium text-foreground",
									children: item.variant_name || item.product_name
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm font-light text-foreground",
									children: item.pricing && formatPrice(item.pricing.selling_price, item.pricing.currency)
								})]
							})]
						})]
					})
				})
			}, item.sku))
		}), pagination && pagination.total_pages > 1 && /* @__PURE__ */ jsx(Pagination, {
			pagination,
			onPageChange
		})]
	});
}
// src/components/category/ProductGrid.tsx
var ProductGrid = ({ skus, isLoading, pagination, onPageChange }) => {
	const { isInWishlist, toggleWishlist } = useWishlist();
	return /* @__PURE__ */ jsx(ProductGrid$1, {
		skus,
		isLoading,
		pagination,
		onPageChange,
		LinkComponent: LineaLink,
		isInWishlist,
		onToggleWishlist: toggleWishlist
	});
};
export { CategoryHeader as n, FilterSortBar as r, ProductGrid as t };

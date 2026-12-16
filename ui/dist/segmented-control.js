"use client";
import { cn } from "./utils.js";
import { IconName } from "./icon-name.js";
import { toggleVariants } from "./toggle.js";
import { ToggleGroup as ToggleGroup$1, ToggleGroupItem, toggleGroupClasses, toggleGroupItemClasses, toggleGroupTrackClasses } from "./toggle-group.js";
import { Radio, RadioGroup, useControlled, useDirection, useIsoLayoutEffect, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/segmented-control.tsx
const SegmentedControlContext = /* @__PURE__ */ React.createContext(null);
const ITEM_SLOT = "segmented-control-item";
/** The track: muted, bordered, on the toggle group's corner (the control corner in Kitora), a 2px inset with 2px between segments. A caller's classes win (tailwind-merge). */
const ROOT_CLASSES = "gap-0.5 rounded-[var(--dk-toggle-group-radius,calc(var(--radius)*0.75))] border bg-muted/60 p-0.5";
/**
* A segment on top of the ToggleGroupItem classes: quiet text, no hover fill, the chosen one raised (`aria-pressed`
* for toggles, `aria-checked` for radios). `last-of-type` repeats the group's `last:` end corner because a radio's
* hidden input (and the indicator) follow the last segment, so it is not the last child.
*/
const ITEM_CLASSES = "min-w-0 gap-1 px-2 font-medium text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-sm group-data-horizontal/toggle-group:data-[spacing=0]:last-of-type:rounded-e-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))]";
const SIZE_CLASSES = {
	xs: "h-5 text-[11px]",
	sm: "h-6 text-[12px]",
	default: "h-7 text-[13px]"
};
/**
* With the indicator the segments draw no face of their own (the indicator is it) and every segment takes the face's
* corner, so the focus ring matches it. The corner overrides repeat the group's variants exactly, so tailwind-merge
* replaces them instead of stacking two.
*/
const INDICATOR_ITEM_CLASSES = "group-data-[spacing=0]/toggle-group:rounded-[max(0px,calc(var(--dk-toggle-group-radius,calc(var(--radius)*0.75))-2px))] group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-[max(0px,calc(var(--dk-toggle-group-radius,calc(var(--radius)*0.75))-2px))] group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-[max(0px,calc(var(--dk-toggle-group-radius,calc(var(--radius)*0.75))-2px))] group-data-horizontal/toggle-group:data-[spacing=0]:last-of-type:rounded-e-[max(0px,calc(var(--dk-toggle-group-radius,calc(var(--radius)*0.75))-2px))] aria-pressed:bg-transparent aria-pressed:shadow-none aria-checked:bg-transparent aria-checked:shadow-none";
const INDICATOR_CLASSES = "pointer-events-none absolute start-0 top-0 -z-10 rounded-[max(0px,calc(var(--dk-toggle-group-radius,calc(var(--radius)*0.75))-2px))] bg-background shadow-sm";
/** Only after the first placement, so the face does not slide in from the corner when the control mounts. */
const INDICATOR_MOTION = "transition-[transform,width] duration-200 ease-out motion-reduce:transition-none";
/**
* One choice of a few as segments in a muted track, the chosen one raised; there is always exactly one value. Built on ui's
* `ToggleGroup` (`semantics="toggle"`) or the primitives' `RadioGroup` (`semantics="radio"`), drawn the same either way.
*/
function SegmentedControl({ value: valueProp, defaultValue, onValueChange, semantics = "toggle", size = "default", disabled = false, indicator = false, options, className, classNames, children, ref, ...props }) {
	const [own, setOwn] = useControlled({
		controlled: valueProp,
		default: defaultValue,
		name: "SegmentedControl"
	});
	const rootRef = React.useRef(null);
	const setRootRef = useMergedRefs(rootRef, ref);
	const [firstChild, setFirstChild] = React.useState(void 0);
	useIsoLayoutEffect(() => {
		if (options || own !== void 0) return;
		const first = rootRef.current?.querySelector(`[data-slot="${ITEM_SLOT}"]`)?.getAttribute("data-value") ?? void 0;
		setFirstChild(first);
	}, [options, own]);
	const current = own ?? options?.[0]?.value ?? firstChild;
	const choose = (next) => {
		if (next === current) return;
		const typed = next;
		setOwn(typed);
		onValueChange?.(typed);
	};
	const context = React.useMemo(() => ({
		semantics,
		size,
		indicator,
		itemClassName: classNames?.item
	}), [
		semantics,
		size,
		indicator,
		classNames?.item
	]);
	const face = useFace(rootRef, indicator ? current : void 0);
	const segments = options ? options.map((o) => /* @__PURE__ */ jsx(IconName, {
		label: typeof o.label === "string" && o.label === o.title ? "" : o.title,
		children: /* @__PURE__ */ jsx(SegmentedControlItem, {
			value: o.value,
			disabled: o.disabled,
			"aria-label": o.title,
			children: o.label
		})
	}, o.value)) : children;
	const indicatorElement = indicator && face ? /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-slot": "segmented-control-indicator",
		className: cn(INDICATOR_CLASSES, face.animate && INDICATOR_MOTION, classNames?.indicator),
		style: {
			width: face.box.width,
			height: face.box.height,
			transform: `translate(${face.box.x}px, ${face.box.y}px)`
		}
	}) : null;
	const rootClassName = cn(ROOT_CLASSES, indicator && "relative isolate", classNames?.root, className);
	const body = /* @__PURE__ */ jsxs(SegmentedControlContext.Provider, {
		value: context,
		children: [segments, indicatorElement]
	});
	if (semantics === "radio") return /* @__PURE__ */ jsx(RadioGroup, {
		ref: setRootRef,
		"data-slot": "segmented-control",
		"data-semantics": "radio",
		"data-spacing": 0,
		"data-orientation": "horizontal",
		value: current ?? null,
		onValueChange: (next) => {
			if (next !== null) choose(next);
		},
		disabled,
		enableHomeAndEndKeys: true,
		style: { "--gap": 0 },
		className: cn(toggleGroupClasses, toggleGroupTrackClasses, rootClassName),
		...props,
		children: body
	});
	return /* @__PURE__ */ jsx(ToggleGroup$1, {
		ref: setRootRef,
		"data-slot": "segmented-control",
		"data-semantics": "toggle",
		value: current === void 0 ? [] : [current],
		onValueChange: (next) => {
			const picked = next[0];
			if (picked !== void 0) choose(picked);
		},
		disallowEmptySelection: true,
		disabled,
		className: rootClassName,
		...props,
		children: body
	});
}
/**
* One segment of a `SegmentedControl`: a toggle button or a radio, by the control's `semantics`. It can be another
* part's render target (`<TooltipTrigger render={<SegmentedControlItem … />} />` to name an icon segment with
* Kitora's Tooltip): its slot and value are written after the props it is given, so a trigger's own `data-slot`
* never replaces them (the indicator and the first-value lookup find segments by them).
*/
function SegmentedControlItem({ value, disabled, className, children, ...props }) {
	const context = React.useContext(SegmentedControlContext);
	if (!context) throw new Error("SegmentedControlItem must be rendered inside a SegmentedControl");
	const { semantics, size, indicator, itemClassName } = context;
	const classes = cn(ITEM_CLASSES, SIZE_CLASSES[size], itemClassName, className, indicator && INDICATOR_ITEM_CLASSES);
	if (semantics === "radio") return /* @__PURE__ */ jsx(Radio.Root, {
		value,
		disabled,
		nativeButton: true,
		render: /* @__PURE__ */ jsx("button", { type: "button" }),
		...props,
		"data-slot": ITEM_SLOT,
		"data-value": value,
		"data-variant": "default",
		"data-size": "default",
		"data-spacing": 0,
		className: cn(toggleGroupItemClasses, toggleVariants({
			variant: "default",
			size: "default"
		}), classes),
		children
	});
	return /* @__PURE__ */ jsx(ToggleGroupItem, {
		...props,
		value,
		disabled,
		"data-slot": ITEM_SLOT,
		"data-value": value,
		className: classes,
		children
	});
}
/**
* The sliding face's box for the segment whose `data-value` is `value` (undefined draws none): measured in a layout
* effect, so it is in place before paint, and again whenever the track or a segment resizes. `offsetLeft` is
* physical, so in right-to-left text (the face anchored at the inline start, the right) the offset is taken from
* the right padding edge instead. `animate` turns on one frame after the first placement.
*/
function useFace(rootRef, value) {
	const direction = useDirection();
	const [box, setBox] = React.useState(null);
	const [animate, setAnimate] = React.useState(false);
	useIsoLayoutEffect(() => {
		const root = rootRef.current;
		if (!root || value === void 0) {
			setBox(null);
			return;
		}
		const measure = () => {
			const item = Array.from(root.querySelectorAll(`[data-slot="${ITEM_SLOT}"]`)).find((el) => el.getAttribute("data-value") === value);
			if (!item) return setBox(null);
			const x = direction === "rtl" || getComputedStyle(root).direction === "rtl" ? item.offsetLeft + item.offsetWidth - root.clientWidth : item.offsetLeft;
			setBox((prev) => prev && prev.x === x && prev.y === item.offsetTop && prev.width === item.offsetWidth && prev.height === item.offsetHeight ? prev : {
				x,
				y: item.offsetTop,
				width: item.offsetWidth,
				height: item.offsetHeight
			});
		};
		measure();
		if (typeof ResizeObserver === "undefined") return void 0;
		const observer = new ResizeObserver(measure);
		observer.observe(root);
		for (const el of root.querySelectorAll(`[data-slot="${ITEM_SLOT}"]`)) observer.observe(el);
		return () => observer.disconnect();
	}, [
		rootRef,
		value,
		direction
	]);
	const placed = box !== null;
	React.useEffect(() => {
		if (!placed || animate) return void 0;
		const frame = requestAnimationFrame(() => setAnimate(true));
		return () => cancelAnimationFrame(frame);
	}, [placed, animate]);
	return box ? {
		box,
		animate
	} : null;
}
//#endregion
export { SegmentedControl, SegmentedControlItem };

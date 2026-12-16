"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { useUIDefaults } from "./defaults.js";
import { isLabelOnly } from "./icon-name.js";
import { Affix, floatButtonVariants } from "./affix.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu.js";
import { Indicator } from "./indicator.js";
import { Tooltip as Tooltip$1, TooltipContent, TooltipTrigger } from "./tooltip.js";
import { DirectionProvider, useDirection, useIsoLayoutEffect } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/float-button.tsx
/**
* A floating action button in a viewport corner: an `Affix` holding a `Button`. `icon` and `label` (required, the accessible name
* and tooltip); `description` makes it extended; `variant`, `shape`, `size`; `href` makes it a link; `badge` adds a count or a dot.
* Takes the `Affix` placement props and every `Button` prop.
*/
function FloatButton({ icon, label, description, tooltip, tooltipSide, variant = "default", shape = "circle", size = "default", href, badge, badgeLabel, position = "bottom-end", offset, zIndex, withinPortal, affixClassName, className, render, ...props }) {
	const extended = description != null && description !== false;
	const app = useUIDefaults("iconButton").name;
	const quiet = isLabelOnly(app);
	const own = (app ?? "tooltip") === "tooltip";
	const showTooltip = !quiet && (tooltip === void 0 ? !extended && own : tooltip !== false && tooltip !== null);
	const native = !quiet && !own && tooltip === void 0 && !extended ? { title: label } : null;
	const button = /* @__PURE__ */ jsxs(Button, {
		...props,
		...native,
		render: href ? /* @__PURE__ */ jsx("a", {
			href,
			"aria-label": extended ? void 0 : label
		}) : render,
		variant,
		size: "icon",
		"aria-label": extended ? void 0 : label,
		"data-float-button": "",
		className: cn(floatButtonVariants({
			size,
			shape,
			extended
		}), className),
		children: [icon, extended ? /* @__PURE__ */ jsx("span", { children: description }) : null]
	});
	const side = tooltipSide ?? (position.endsWith("end") ? "inline-start" : "inline-end");
	const withTooltip = showTooltip ? /* @__PURE__ */ jsxs(Tooltip$1, { children: [/* @__PURE__ */ jsx(TooltipTrigger, { render: button }), /* @__PURE__ */ jsx(TooltipContent, {
		side,
		children: tooltip === void 0 || tooltip === true ? label : tooltip
	})] }) : button;
	return /* @__PURE__ */ jsx(Affix, {
		"data-slot": "float-button",
		position,
		offset,
		zIndex,
		withinPortal,
		className: affixClassName,
		children: badge === void 0 || badge === false ? withTooltip : /* @__PURE__ */ jsx(Indicator, {
			count: typeof badge === "number" ? badge : void 0,
			label: badgeLabel,
			offset: shape === "circle" ? 6 : 2,
			children: withTooltip
		})
	});
}
const SpeedDialContext = /* @__PURE__ */ React.createContext(null);
function useSpeedDialContext(part) {
	const context = React.useContext(SpeedDialContext);
	if (!context) throw new Error(`<${part}> must be rendered inside <SpeedDial>.`);
	return context;
}
/** Key events this module re-dispatched with a swapped arrow: they pass through the swap untouched. */
const SWAPPED = /* @__PURE__ */ new WeakSet();
/** Re-dispatches a keydown as another key on the same target, so the menu's own handlers see the dial's arrow as theirs. */
function redispatchKey(event, key) {
	event.preventDefault();
	event.stopPropagation();
	const next = new KeyboardEvent("keydown", {
		key,
		code: key,
		bubbles: true,
		cancelable: true
	});
	SWAPPED.add(next);
	event.target.dispatchEvent(next);
}
const hasModifier = (event) => event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
/**
* The dial's root: its open state, controlled (`open` + `onOpenChange`) or not (`defaultOpen`). Holds a `SpeedDialTrigger` and a
* `SpeedDialContent` of `SpeedDialAction`s. Not modal by default: the page stays usable around an open dial.
*/
function SpeedDial({ open: openProp, defaultOpen = false, onOpenChange, modal = false, children }) {
	const [ownOpen, setOwnOpen] = React.useState(defaultOpen);
	const open = openProp ?? ownOpen;
	const [direction, setDirection] = React.useState("up");
	const context = React.useMemo(() => ({
		open,
		direction,
		setDirection
	}), [open, direction]);
	return /* @__PURE__ */ jsx(SpeedDialContext.Provider, {
		value: context,
		children: /* @__PURE__ */ jsx(DropdownMenu, {
			open,
			modal,
			orientation: direction === "start" || direction === "end" ? "horizontal" : "vertical",
			onOpenChange: (next, details) => {
				if (openProp === void 0) setOwnOpen(next);
				onOpenChange?.(next, details);
			},
			children
		})
	});
}
/** The FloatButton that opens the dial: `icon`, `openIcon`, `label` (its name), and every FloatButton prop. */
function SpeedDialTrigger({ icon, openIcon, onKeyDown, ...props }) {
	const { open, direction } = useSpeedDialContext("SpeedDialTrigger");
	const vertical = direction === "up" || direction === "down";
	return /* @__PURE__ */ jsx(FloatButton, {
		...props,
		tooltip: false,
		render: /* @__PURE__ */ jsx(DropdownMenuTrigger, {}),
		"data-slot": "speed-dial-trigger",
		icon: open && openIcon ? openIcon : /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: cn("inline-flex transition-transform duration-200 motion-reduce:transition-none", open && "motion-safe:rotate-45"),
			children: icon
		}),
		onKeyDown: (event) => {
			onKeyDown?.(event);
			if (event.defaultPrevented || SWAPPED.has(event.nativeEvent) || hasModifier(event) || open) return;
			if (event.key !== "ArrowUp") return;
			if (vertical) redispatchKey(event, "ArrowDown");
			else {
				event.preventDefault();
				event.currentTarget.click();
			}
		}
	});
}
/** The menu side each direction opens toward; `start` and `end` resolve to a physical side by the reading direction. */
function sideOf(direction, rtl) {
	if (direction === "up") return "top";
	if (direction === "down") return "bottom";
	return direction === "start" !== rtl ? "left" : "right";
}
const DIRECTION_CLASS = {
	up: "flex-col-reverse",
	down: "flex-col",
	start: "flex-row-reverse",
	end: "flex-row"
};
/** The actions: a column or row with no surface, `direction` up (default), down, start or end from the trigger. */
function SpeedDialContent({ direction = "up", sideOffset = 8, className, onKeyDownCapture, ...props }) {
	const { setDirection } = useSpeedDialContext("SpeedDialContent");
	const dir = useDirection();
	useIsoLayoutEffect(() => setDirection(direction), [direction, setDirection]);
	const content = /* @__PURE__ */ jsx(DropdownMenuContent, {
		...props,
		"data-slot": "speed-dial-content",
		"data-direction": direction,
		side: sideOf(direction, dir === "rtl"),
		align: "center",
		sideOffset,
		className: cn("flex w-auto min-w-0 items-center gap-2 overflow-visible bg-transparent [backdrop-filter:none] p-0 shadow-none ring-0", DIRECTION_CLASS[direction], className),
		onKeyDownCapture: (event) => {
			onKeyDownCapture?.(event);
			if (direction !== "up" || SWAPPED.has(event.nativeEvent) || hasModifier(event)) return;
			if (event.key === "ArrowUp") redispatchKey(event, "ArrowDown");
			else if (event.key === "ArrowDown") redispatchKey(event, "ArrowUp");
		}
	});
	return direction === "start" ? /* @__PURE__ */ jsx(DirectionProvider, {
		direction: dir === "rtl" ? "ltr" : "rtl",
		children: content
	}) : content;
}
/** One action: a round 40px menu item with an icon, named by `label`. `onClick` runs it; the dial then closes. */
function SpeedDialAction({ icon, label, showLabel, className, ...props }) {
	const { direction } = useSpeedDialContext("SpeedDialAction");
	const vertical = direction === "up" || direction === "down";
	return /* @__PURE__ */ jsxs(DropdownMenuItem, {
		...props,
		"data-slot": "speed-dial-action",
		className: cn("size-10 shrink-0 justify-center overflow-visible rounded-full border border-border bg-background p-0 text-foreground shadow-md [&_svg:not([class*='size-'])]:size-4", className),
		children: [icon, /* @__PURE__ */ jsx("span", {
			"data-slot": "speed-dial-action-label",
			className: cn("pointer-events-none absolute rounded-md bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-sm ring-1 ring-foreground/10", vertical ? "end-full top-1/2 me-2 -translate-y-1/2" : "bottom-full left-1/2 mb-2 -translate-x-1/2", showLabel === true ? null : showLabel === false ? "sr-only" : "pointer-fine:sr-only"),
			children: label
		})]
	});
}
//#endregion
export { FloatButton, SpeedDial, SpeedDialAction, SpeedDialContent, SpeedDialTrigger };

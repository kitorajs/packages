"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { useUIDefaults } from "./defaults.js";
import { IconName } from "./icon-name.js";
import { Tooltip as Tooltip$1, TooltipContent, TooltipTrigger } from "./tooltip.js";
import { Toggle } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/icon-button.tsx
/** The icon sizes, mapped onto `Button`'s icon sizes: xs 24px, sm 28px, default 32px, lg 36px. */
const ICON_SIZE = {
	xs: "icon-xs",
	sm: "icon-sm",
	default: "icon",
	lg: "icon-lg"
};
/** Ghost icons are muted until hovered; other variants keep their own colours. */
const GHOST_ICON_CLASS = "text-muted-foreground hover:text-foreground";
/** The pressed state uses the primary tint so toggles read at a glance, on any variant. */
const PRESSED_CLASS = "data-pressed:bg-primary/12 data-pressed:text-primary";
/** An icon-only `Button` (ghost by default) with a required accessible name, an optional pressed state that makes it a toggle, and a native title or a styled tooltip. */
function IconButton({ label, pressed, defaultPressed, onPressedChange, size = "sm", variant = "ghost", tooltip: tooltipProp, tooltipSide: tooltipSideProp, type, disabled, focusableWhenDisabled, className, children, ...rest }) {
	const d = useUIDefaults("iconButton");
	const tooltip = tooltipProp !== void 0 ? tooltipProp : d.name === "tooltip" ? true : d.name === "none" ? false : void 0;
	const tooltipSide = tooltipSideProp ?? d.tooltipSide ?? "top";
	const styled = tooltip !== void 0 && tooltip !== false && tooltip !== null;
	const isToggle = pressed !== void 0 || defaultPressed !== void 0 || onPressedChange !== void 0;
	const buttonProps = {
		...rest,
		type: type ?? (rest.render ? void 0 : "button"),
		variant,
		size: ICON_SIZE[size],
		disabled,
		focusableWhenDisabled: focusableWhenDisabled ?? (styled && Boolean(disabled)),
		"aria-label": label,
		title: tooltip === void 0 ? label : void 0,
		className: cn(variant === "ghost" && GHOST_ICON_CLASS, PRESSED_CLASS, className)
	};
	const element = isToggle ? /* @__PURE__ */ jsx(Toggle, {
		pressed,
		defaultPressed,
		onPressedChange: onPressedChange ? (next) => onPressedChange(next) : void 0,
		disabled,
		render: /* @__PURE__ */ jsx(Button, { ...buttonProps })
	}) : /* @__PURE__ */ jsx(Button, { ...buttonProps });
	if (!styled) return React.cloneElement(element, void 0, children);
	return /* @__PURE__ */ jsxs(Tooltip$1, { children: [/* @__PURE__ */ jsx(TooltipTrigger, {
		render: element,
		children
	}), /* @__PURE__ */ jsx(TooltipContent, {
		side: tooltipSide,
		children: tooltip === true ? label : tooltip
	})] });
}
//#endregion
export { IconButton, IconName };

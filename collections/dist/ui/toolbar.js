"use client";
import { useControllable } from "../react/controllable.js";
import { cn } from "./styles.js";
import { Separator, Toggle, useToolbarRootContext } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarSpacer, ToolbarToggle, ToolbarToggleGroup, toolbarCompactItemClass } from "@kitora/ui/toolbar";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/toolbar.tsx
/** Which way a toolbar lays out its controls and which arrow keys rove them. */
const TOOLBAR_ORIENTATIONS = ["horizontal", "vertical"];
/** See the file header. A horizontal bar spans its container (`w-auto`, where ui's bar is `w-fit`), as this kit's toolbar always has. */
function Toolbar$1({ orientation = "horizontal", loop = false, className, children, ...aria }) {
	return /* @__PURE__ */ jsx(Toolbar, {
		"aria-label": aria["aria-label"],
		orientation,
		loopFocus: loop,
		density: "compact",
		className: cn(orientation === "horizontal" && "w-auto", className),
		children
	});
}
/**
* A button in a toolbar (also the trigger to give a `Menu` inside one). A disabled one is skipped by the arrow keys; outside a `Toolbar` it is a
* plain styled button.
*/
function ToolbarButton$1({ className, ref, ...props }) {
	if (useToolbarRootContext(true)) return /* @__PURE__ */ jsx(ToolbarButton, {
		ref,
		density: "compact",
		focusableWhenDisabled: false,
		"data-roving-item": "",
		...props,
		className
	});
	return /* @__PURE__ */ jsx("button", {
		ref,
		type: "button",
		"data-roving-item": "",
		...props,
		className: cn(toolbarCompactItemClass, className)
	});
}
/** A two-state button (`aria-pressed`): Bold, Italic, Wrap. `value` is the toggle's value (what it is called in a `ToggleGroup`). */
function ToolbarToggle$1({ pressed, defaultPressed = false, onPressedChange, className, ref, value, ...props }) {
	const toolbar = useToolbarRootContext(true);
	const toggleProps = {
		pressed,
		defaultPressed,
		value: value === void 0 ? void 0 : String(value),
		onPressedChange: (next) => onPressedChange?.(next)
	};
	if (toolbar) return /* @__PURE__ */ jsx(ToolbarToggle, {
		ref,
		density: "compact",
		focusableWhenDisabled: false,
		...toggleProps,
		"data-roving-item": "",
		...props,
		className
	});
	return /* @__PURE__ */ jsx(Toggle, {
		ref,
		...toggleProps,
		"data-roving-item": "",
		...props,
		className: cn(toolbarCompactItemClass, className)
	});
}
/** A set of toggle buttons that share one value; each button is its own stop in the toolbar's roving order. */
function ToolbarToggleGroup$1({ type, choices, value, defaultValue = [], onValueChange, label, showLabels = false }) {
	const [selected, setSelected] = useControllable(value, defaultValue, (next) => onValueChange?.([...next]));
	return /* @__PURE__ */ jsx(ToolbarToggleGroup, {
		"aria-label": label,
		multiple: type === "multiple",
		value: selected,
		onValueChange: (next) => setSelected(next),
		children: choices.map((c) => /* @__PURE__ */ jsx(IconName, {
			label: showLabels ? "" : c.label,
			children: /* @__PURE__ */ jsxs(ToolbarToggle$1, {
				value: c.value,
				"aria-label": showLabels ? void 0 : c.label,
				disabled: c.disabled,
				children: [c.icon, showLabels || !c.icon ? c.label : null]
			})
		}, c.value))
	});
}
/** A divider between control groups (`role="separator"`, perpendicular to the toolbar). */
function ToolbarSeparator$1() {
	if (useToolbarRootContext(true)) return /* @__PURE__ */ jsx(ToolbarSeparator, { density: "compact" });
	return /* @__PURE__ */ jsx(Separator, {
		orientation: "vertical",
		className: "mx-1 h-4 w-px shrink-0 bg-border"
	});
}
/** Free space that pushes the following controls to the far end. */
function ToolbarSpacer$1() {
	return /* @__PURE__ */ jsx(ToolbarSpacer, {});
}
//#endregion
export { TOOLBAR_ORIENTATIONS, Toolbar$1 as Toolbar, ToolbarButton$1 as ToolbarButton, ToolbarSeparator$1 as ToolbarSeparator, ToolbarSpacer$1 as ToolbarSpacer, ToolbarToggle$1 as ToolbarToggle, ToolbarToggleGroup$1 as ToolbarToggleGroup };

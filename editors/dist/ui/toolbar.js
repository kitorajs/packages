"use client";
import { EDITOR_TOOLBAR_CLASS } from "../shell/shell.js";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
import { ToolbarSpacer } from "@kitora/ui/toolbar";
import { ToolbarButton } from "@kitora/collections";
import { useRoving } from "@kitora/keyboard/roving";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/toolbar.tsx
/** A horizontal toolbar: Tab lands on one button, ←/→, Home and End move between them. */
function EditorToolbar({ label, className, children, controls }) {
	const { ref } = useRoving({
		orientation: "horizontal",
		loop: true,
		typeahead: false
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "toolbar",
		"aria-label": label,
		"aria-controls": controls,
		"aria-orientation": "horizontal",
		className: cn(EDITOR_TOOLBAR_CLASS, className),
		children
	});
}
/**
* The editor look on top of collections' toolbar button: 24px tall, 12px text, muted until hovered or
* pressed, 12px icons unless an icon sets its own size. Merged by `cn`, so each class replaces its
* collections counterpart (h-7 → h-6, the primary pressed tint → accent, and so on).
*/
const EDITOR_TOOL_CLASS = "h-6 min-w-6 shrink-0 gap-1 whitespace-nowrap rounded border border-transparent px-1 text-[12px] font-normal text-muted-foreground select-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 aria-[pressed=true]:bg-accent aria-[pressed=true]:text-foreground [&_svg:not([class*='size-'])]:size-3";
/** A 24px icon button for an editor toolbar. Mousedown never steals the editor's focus. */
function ToolbarButton$1({ label, keyText, pressed, className, children, onMouseDown, ...rest }) {
	return /* @__PURE__ */ jsx(IconName, {
		label: keyText ? `${label} (${keyText})` : label,
		children: /* @__PURE__ */ jsx(ToolbarButton, {
			"aria-label": label,
			"aria-pressed": pressed,
			"data-state": pressed === void 0 ? void 0 : pressed ? "on" : "off",
			onMouseDown: (event) => {
				event.preventDefault();
				onMouseDown?.(event);
			},
			className: cn(EDITOR_TOOL_CLASS, pressed && "bg-accent text-foreground", className),
			...rest,
			children
		})
	});
}
/** A thin vertical rule between toolbar groups. */
function ToolbarSeparator({ className }) {
	return /* @__PURE__ */ jsx("span", {
		role: "separator",
		"aria-orientation": "vertical",
		className: cn("mx-0.5 h-4 w-px shrink-0 bg-border", className)
	});
}
/** Pushes the following toolbar items to the end: ui's `ToolbarSpacer` (one implementation; it was a span copy here). */
function ToolbarSpacer$1({ className }) {
	return /* @__PURE__ */ jsx(ToolbarSpacer, { className });
}
//#endregion
export { EditorToolbar, ToolbarButton$1 as ToolbarButton, ToolbarSeparator, ToolbarSpacer$1 as ToolbarSpacer };

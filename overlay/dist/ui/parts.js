"use client";
import { Overlay } from "../react/overlay.js";
import { useUiMessages } from "./messages.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Drawer } from "@kitora/primitives/react";
import { cn } from "@kitora/ui/utils";
import { LoaderCircle } from "lucide-react";
import { Button } from "@kitora/ui/button";
//#region src/ui/parts.tsx
/** The sticky header part of a preset overlay: the title (its accessible name), an optional description, actions and the × button. */
function OverlayHeader({ title, description, closeButton = true, actions, className }) {
	const messages = useUiMessages();
	return /* @__PURE__ */ jsxs("div", {
		"data-overlay-header": "",
		className: cn("flex shrink-0 items-start gap-2 border-b px-4 py-2.5", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex min-w-0 flex-1 flex-col gap-0.5",
				children: [/* @__PURE__ */ jsx(Drawer.Title, {
					className: "font-heading text-sm leading-6 font-medium",
					children: title
				}), description ? /* @__PURE__ */ jsx(Drawer.Description, {
					className: "text-xs text-muted-foreground",
					children: description
				}) : null]
			}),
			actions,
			closeButton ? /* @__PURE__ */ jsx(Overlay.Close, {
				render: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "icon-sm",
					"aria-label": messages.close,
					className: "-me-1.5"
				}),
				children: /* @__PURE__ */ jsx(CloseIcon, {})
			}) : null
		]
	});
}
/** The scrolling body part of a preset overlay, between `OverlayHeader` and `OverlayFooter`; keyboard-reachable so it can scroll. */
function OverlayBody({ className, children }) {
	return /* @__PURE__ */ jsx(Drawer.Content, {
		"data-overlay-body": "",
		tabIndex: 0,
		className: cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3 outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset", className),
		children
	});
}
/** The sticky footer part of a preset overlay, holding its buttons right-aligned. */
function OverlayFooter({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		"data-overlay-footer": "",
		className: cn("flex shrink-0 flex-wrap items-center justify-end gap-2 rounded-b-[inherit] border-t bg-muted/40 px-4 py-2", className),
		children
	});
}
/** The × glyph of the close buttons: an inline SVG sized by its host, hidden from assistive tech. */
function CloseIcon() {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", { d: "M18 6 6 18M6 6l12 12" })
	});
}
/** The busy spinner (confirm's pending button): no size of its own, so the host (ui `Button`) sizes it; spins; hidden from assistive tech. */
function SpinnerIcon() {
	return /* @__PURE__ */ jsx(LoaderCircle, {
		"aria-hidden": "true",
		className: "animate-spin"
	});
}
//#endregion
export { CloseIcon, OverlayBody, OverlayFooter, OverlayHeader, SpinnerIcon };

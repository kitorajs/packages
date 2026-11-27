"use client";
import { useExitTransition } from "../react/presence.js";
import { Spinner } from "./progress.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/loading-overlay.tsx
/** How the content behind the spinner is muted: a translucent fill, a blur on top of it, or nothing (the spinner alone). */
const LOADING_OVERLAY_BACKDROPS = [
	"dim",
	"blur",
	"none"
];
/**
* The backdrop fills. `dim` mixes the page background over the content at 70%, so text under it falls well below readable contrast and is plainly
* "not now"; `blur` adds a 2px blur on top of a lighter dim. Both read the `background` token, so a dark theme dims to dark.
*/
const BACKDROP_CLASS = {
	dim: "bg-background/70",
	blur: "bg-background/50 backdrop-blur-[2px]",
	none: ""
};
/** The fade: 150ms opacity, starting and ending transparent; off under reduced motion. */
const FADE_CLASS = "transition-opacity duration-150 ease-out data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none";
/** See the file header. */
function LoadingOverlay({ visible = true, label = "Loading", showLabel = false, backdrop = "dim", size = "md", variant = "ring", indicator, className, classNames = {}, children }) {
	const presence = useExitTransition(visible);
	return /* @__PURE__ */ jsxs("div", {
		"data-loading-overlay-root": "",
		"data-loading": visible ? "" : void 0,
		"aria-busy": visible || void 0,
		className: cn("relative", classNames.root, className),
		children: [/* @__PURE__ */ jsx("div", {
			"data-loading-overlay-content": "",
			inert: visible || void 0,
			className: classNames.content,
			children
		}), presence.mounted ? /* @__PURE__ */ jsx("div", {
			ref: presence.ref,
			...presence.props,
			"data-loading-overlay": "",
			"data-backdrop": backdrop,
			className: cn("absolute inset-0 z-10 grid place-items-center rounded-[inherit] pointer-events-auto", BACKDROP_CLASS[backdrop], FADE_CLASS, classNames.overlay),
			children: indicator ?? /* @__PURE__ */ jsxs("div", {
				"data-loading-overlay-indicator": "",
				className: cn("flex flex-col items-center gap-2 text-primary", classNames.indicator),
				children: [/* @__PURE__ */ jsx(Spinner, {
					size,
					variant,
					label
				}), showLabel ? /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: "text-[13px] font-medium text-foreground",
					children: label
				}) : null]
			})
		}) : null]
	});
}
//#endregion
export { LOADING_OVERLAY_BACKDROPS, LoadingOverlay };

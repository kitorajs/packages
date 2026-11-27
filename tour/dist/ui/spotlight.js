"use client";
import { clipRect, inflateRect, spotlightPath } from "../core/spotlight.js";
import { useTargetRect, useViewportSize } from "../react/rect.js";
import { layerZIndex, usePortalTarget } from "@kitora/overlay";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { createPortal } from "react-dom";
//#region src/ui/spotlight.tsx
/** One step under the overlay band, so the tour popover (an overlay entry) always paints above the dim. */
const SPOTLIGHT_Z_INDEX = `calc(${layerZIndex("overlay")} - 1)`;
/** The dimmed page with a rounded hole over `target`, portalled just under the overlay band so the tour card paints above it. */
function TourSpotlight({ target, padding = 6, radius = 8, interactive = false, onBackdropClick, className, classNames }) {
	const viewport = useViewportSize();
	const rect = useTargetRect(target);
	const { container, props: scopeProps } = usePortalTarget({ fixed: true });
	if (container === null || viewport.width === 0) return null;
	const hole = rect ? clipRect(inflateRect(rect, padding), viewport) : null;
	const style = { zIndex: SPOTLIGHT_Z_INDEX };
	const transition = { transition: "d 220ms cubic-bezier(.2,.8,.2,1)" };
	return createPortal(/* @__PURE__ */ jsxs("svg", {
		"aria-hidden": "true",
		"data-tour-spotlight": "",
		...scopeProps,
		"data-hole": hole ? "" : void 0,
		className: cn("pointer-events-none fixed inset-0 h-full w-full", scopeProps.className, className),
		style: {
			...scopeProps.style,
			...style
		},
		width: viewport.width,
		height: viewport.height,
		children: [/* @__PURE__ */ jsx("path", {
			d: spotlightPath(viewport, hole, radius),
			fillRule: "evenodd",
			className: cn("pointer-events-auto fill-black/55 motion-reduce:transition-none! dark:fill-black/70", classNames?.backdrop),
			style: transition,
			onClick: onBackdropClick
		}), hole ? /* @__PURE__ */ jsx("rect", {
			x: hole.x,
			y: hole.y,
			width: hole.width,
			height: hole.height,
			rx: Math.min(radius, hole.width / 2, hole.height / 2),
			className: cn("fill-transparent stroke-white/70 dark:stroke-white/40", interactive ? "pointer-events-none" : "pointer-events-auto", classNames?.ring),
			strokeWidth: 1.5
		}) : null]
	}), container);
}
//#endregion
export { SPOTLIGHT_Z_INDEX, TourSpotlight };

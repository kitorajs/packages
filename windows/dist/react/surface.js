"use client";
import { BREAKPOINT_ORDER, useResolvedSurface } from "@kitora/overlay";
//#region src/react/surface.ts
/** The overlay surfaces a window can fall back to. */
const MOBILE_SURFACES = ["fullscreen", "bottom-sheet"];
/** The normal presentation: a floating window on the desktop. */
const DESKTOP_SURFACE = "desktop";
/** Default: full screen below `sm` (640 px), the overlay kit's sheet breakpoint. */
const DEFAULT_MOBILE_FALLBACK = {
	breakpoint: "sm",
	surface: "fullscreen"
};
/** The attribute a window carries while it renders as a mobile surface; the stylesheet keys off it. */
const SURFACE_ATTR = "data-window-surface";
/** The surface map: `surface` below the breakpoint, the desktop from it up. Pure, for tests. */
function surfaceMap(fallback) {
	const from = BREAKPOINT_ORDER.indexOf(fallback.breakpoint);
	const at = (b) => BREAKPOINT_ORDER.indexOf(b) >= from ? DESKTOP_SURFACE : fallback.surface;
	return {
		base: fallback.surface,
		sm: at("sm"),
		md: at("md"),
		lg: at("lg"),
		xl: at("xl")
	};
}
/** The surface windows render as now; `null` turns the fallback off (always the desktop). */
function useWindowSurface(fallback) {
	return useResolvedSurface(fallback ? surfaceMap(fallback) : DESKTOP_SURFACE, DESKTOP_SURFACE);
}
//#endregion
export { DEFAULT_MOBILE_FALLBACK, DESKTOP_SURFACE, MOBILE_SURFACES, SURFACE_ATTR, surfaceMap, useWindowSurface };

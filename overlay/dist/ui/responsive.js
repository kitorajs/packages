"use client";
import { useCallback, useSyncExternalStore } from "react";
//#region src/ui/responsive.ts
/** Tailwind v4's default breakpoints, smallest first; each is a `min-width` in px. */
const BREAKPOINTS = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280
};
/** Iteration order for resolving a map: larger breakpoints win when they match. */
const BREAKPOINT_ORDER = [
	"sm",
	"md",
	"lg",
	"xl"
];
/** The modal surfaces the one Drawer root renders (anchored/lightbox/inline belong to later phases). */
const MODAL_SURFACES = [
	"center",
	"sheet",
	"bottom-sheet",
	"fullscreen"
];
/** The server (and hydration) snapshot: distinct from every real one, so a phone-width client ("0000") is never mistaken for it. */
const SERVER = "ssr";
function queryFor(b) {
	return `(min-width: ${BREAKPOINTS[b]}px)`;
}
/** Environments without `matchMedia` (some test DOMs, embedded webviews) resolve like the server: `base`. */
function hasMatchMedia() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function";
}
function readSnapshot() {
	if (!hasMatchMedia()) return SERVER;
	return BREAKPOINT_ORDER.map((b) => window.matchMedia(queryFor(b)).matches ? "1" : "0").join("");
}
function subscribe(onChange) {
	if (!hasMatchMedia()) return () => {};
	const lists = BREAKPOINT_ORDER.map((b) => window.matchMedia(queryFor(b)));
	for (const l of lists) l.addEventListener("change", onChange);
	return () => {
		for (const l of lists) l.removeEventListener("change", onChange);
	};
}
/** Pure: the surface a spec resolves to for a breakpoint snapshot. Exported for tests and SSR callers. */
function resolveSurface(spec, snapshot) {
	if (typeof spec === "string") return spec;
	let out = spec.base;
	BREAKPOINT_ORDER.forEach((b, i) => {
		const value = spec[b];
		if (value !== void 0 && snapshot[i] === "1") out = value;
	});
	return out;
}
/**
* The surface for the current viewport. `ssrSurface` overrides what the server
* (and hydration) render; default `base`. Hosts that know the device class
* (a UA hint) pass it to avoid a post-hydration switch.
*/
function useResolvedSurface(spec, ssrSurface) {
	const snapshot = useSyncExternalStore(subscribe, readSnapshot, () => SERVER);
	if (snapshot === SERVER) return ssrSurface ?? (typeof spec === "string" ? spec : spec.base);
	return resolveSurface(spec, snapshot);
}
/** Below this width (Tailwind `md`, 768px) an `auto` field surface is a bottom sheet. */
const SHEET_MEDIA_QUERY = `(max-width: ${BREAKPOINTS.md - .02}px)`;
/** A touch screen's pointer: an `auto` field surface is a bottom sheet at any width. */
const COARSE_POINTER_QUERY = "(pointer: coarse)";
/** The two surfaces a field's picker opens on. */
const FIELD_OVERLAY_SURFACES = ["popover", "sheet"];
/** What a host asks for: one of the surfaces, or `auto` (decided by the viewport and the pointer). */
const FIELD_OVERLAY_PREFERENCES = ["auto", ...FIELD_OVERLAY_SURFACES];
/** Pure: the surface a preference resolves to (`auto` is a sheet on a narrow viewport or a touch pointer). Exported for tests and SSR callers. */
function resolveFieldOverlaySurface(preference, env) {
	if (preference !== "auto") return preference;
	return env.narrow || env.coarse ? "sheet" : "popover";
}
/**
* `true` while the viewport matches `query`. SSR-safe by construction: the
* server snapshot is always `false`, React hydrates with it and then re-renders
* with the browser's answer, so a viewport-dependent surface never causes a
* hydration mismatch. `false` in engines without `matchMedia` (jsdom, old WebViews).
*/
function useMediaQuery(query) {
	const subscribe = useCallback((onChange) => {
		if (!hasMatchMedia()) return () => {};
		const list = window.matchMedia(query);
		list.addEventListener("change", onChange);
		return () => list.removeEventListener("change", onChange);
	}, [query]);
	const read = useCallback(() => hasMatchMedia() && window.matchMedia(query).matches, [query]);
	return useSyncExternalStore(subscribe, read, () => false);
}
/** True under a coarse (touch) primary pointer; false on the server and before hydration. */
function useCoarsePointer() {
	return useMediaQuery(COARSE_POINTER_QUERY);
}
/**
* The surface a field's picker opens on right now, for a preference (default
* `auto`). The server and the first client render always get the popover (both
* queries read false there), and the surface switches after hydration, so it
* never causes a hydration mismatch; nothing is open on first render anyway.
*/
function useFieldOverlaySurface(preference = "auto") {
	return resolveFieldOverlaySurface(preference, {
		narrow: useMediaQuery(SHEET_MEDIA_QUERY),
		coarse: useCoarsePointer()
	});
}
//#endregion
export { BREAKPOINTS, BREAKPOINT_ORDER, COARSE_POINTER_QUERY, FIELD_OVERLAY_PREFERENCES, FIELD_OVERLAY_SURFACES, MODAL_SURFACES, SHEET_MEDIA_QUERY, resolveFieldOverlaySurface, resolveSurface, useCoarsePointer, useFieldOverlaySurface, useMediaQuery, useResolvedSurface };

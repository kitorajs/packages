"use client";
import { Overlay } from "../react/overlay.js";
import { useRouteOverlaysValue } from "./context.js";
import { activeOverlayKey, sliceSignature, withOverlay, withoutOverlay } from "./search.js";
import { useState } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/router/route-overlay.tsx
/** How opening lands in history: `push` (Back closes it, the default) or `replace` (no history entry). */
const ROUTE_OVERLAY_HISTORY = ["push", "replace"];
/** Stack entry names of route overlays are `route:<key>`: devtools, tests and the adapter's own lookup. */
const ROUTE_ENTRY_PREFIX = "route:";
/** The stack entry name for the route overlay `key` (`route:<key>`). */
function routeEntryName(key) {
	return `${ROUTE_ENTRY_PREFIX}${key}`;
}
/** Close reasons that come FROM a navigation: the URL is already changing, so the entry must not navigate again. */
function isNavigationReason(reason) {
	return reason === "back" || reason === "route";
}
/**
* Defines an overlay whose open state is the URL: `?overlay=<key>` plus its params opens `Body`, and Back closes it.
* Pass the result to `RouteOverlays` and link to it with `RouteOverlayLink`.
*/
function routeOverlay(Body, options) {
	const { key, toSearch } = options;
	const name = routeEntryName(key);
	const read = (search) => activeOverlayKey(search) === key ? options.params(search) : null;
	const sliceKeys = (search) => {
		const current = read(search);
		return current === null ? [] : Object.keys(toSearch(current));
	};
	const dismiss = {
		...options.dismiss,
		back: options.dismiss?.back ?? true
	};
	function Entry() {
		const ctx = useRouteOverlaysValue();
		const current = read(ctx.search);
		const sig = current === null ? null : sliceSignature(toSearch(current));
		const [shown, setShown] = useState(null);
		if (current !== null && sig !== null && sig !== shown?.sig) setShown({
			sig,
			params: current
		});
		const params = shown?.params ?? current;
		return /* @__PURE__ */ jsx(Overlay, {
			open: current !== null,
			kind: options.kind,
			surface: options.surface,
			modal: options.modal,
			dismiss,
			name,
			driver: "route",
			onOpenChange: (open, reason) => {
				if (!open && reason !== null && !isNavigationReason(reason)) ctx.closeFromUi(key);
			},
			children: /* @__PURE__ */ jsx(Overlay.Content, { children: params === null ? null : /* @__PURE__ */ jsx(Body, { params }) })
		});
	}
	return {
		key,
		name,
		Entry,
		history: options.history ?? "push",
		mask: null,
		read,
		isOpenIn: (search) => read(search) !== null,
		closed: (search) => withoutOverlay(search, sliceKeys(search)),
		search: (params, from = {}) => withOverlay(from, key, toSearch(params), sliceKeys(from))
	};
}
/**
* O23: the overlay whose canonical home is a page (photo, record). A soft open
* from the list navigates with a TanStack route mask — the address bar shows
* `mask(params)` (`/photos/3`) while the list stays rendered with the overlay
* over it; a hard load of that URL renders the page route, which renders the
* same body as a page. Pass `unmaskOnReload: true` in the mask to make a
* reload a hard load too (TanStack's default keeps the overlay on reload).
*/
function maskedOverlay(def, mask) {
	return {
		...def,
		mask: (params) => (navigate, href, replace) => {
			navigate({
				href,
				replace,
				resetScroll: false,
				mask: mask(params)
			});
		}
	};
}
//#endregion
export { ROUTE_ENTRY_PREFIX, ROUTE_OVERLAY_HISTORY, maskedOverlay, routeEntryName, routeOverlay };

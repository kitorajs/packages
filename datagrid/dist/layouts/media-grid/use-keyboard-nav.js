"use client";
import * as React from "react";
import { createRoving, domRovingSource } from "@kitora/keyboard/roving";
//#region src/layouts/media-grid/use-keyboard-nav.ts
/**
* MediaGrid - Geometric keyboard nav, on `@kitora/keyboard/roving`.
*
*   - Arrow keys move focus across the card grid; the column count is read
*     live from the host's `grid-template-columns` (`columns: "auto"`), Left /
*     Right continue into the next / previous row (`flow`), nothing wraps
*   - Home / End go to the row's ends, Ctrl+Home / Ctrl+End to the grid's,
*     PageUp / PageDown jump a few rows
*   - one Tab stop for the whole grid (roving tabindex, K61): Tab leaves the
*     grid instead of walking every card
*   - Space toggles and Enter opens: the card's own handler
*     (`media-grid-card.tsx`), so `onToggle` / `onOpen` are not called from
*     here any more; they stay in the options for callers that pass them
*
* The listener sits on the host, not on `window`, and the arrow keys are
* declared as the grid's own (`data-kb-owns`), so a global binding on an arrow
* yields while a card has focus (K92). Layout-agnostic shortcuts (⌘A, Escape)
* are `useDataGridSelectionShortcuts` — keep those wired separately at the
* layout root.
*/
/** The selector of a card, shared with `media-grid-card.tsx`. */
const CARD_SELECTOR = "[data-media-grid-card]";
/** Arrow-key, Home/End and PageUp/PageDown focus movement across the media grid's cards, with one Tab stop for the whole grid. */
function useMediaGridKeyboardNav(options) {
	const { enabled, hostRef, rowIds } = options;
	const bound = React.useRef(null);
	React.useEffect(() => {
		const host = enabled ? hostRef.current : null;
		const current = bound.current;
		if (current && current.host === host) {
			current.roving.sync();
			return;
		}
		if (current) release(current.host, current.roving);
		bound.current = null;
		if (!host) return;
		bound.current = {
			host,
			roving: createRoving(host, {
				layout: "grid",
				columns: "auto",
				flow: true,
				loop: false,
				typeahead: false,
				source: domRovingSource(host, CARD_SELECTOR)
			})
		};
	}, [
		enabled,
		hostRef,
		rowIds
	]);
	React.useEffect(() => () => {
		const current = bound.current;
		if (current) release(current.host, current.roving);
		bound.current = null;
	}, []);
}
/** Unbinds and hands every card its own Tab stop back, as the cards render them. */
function release(host, roving) {
	roving.destroy();
	for (const card of host.querySelectorAll(CARD_SELECTOR)) card.tabIndex = 0;
}
//#endregion
export { useMediaGridKeyboardNav };

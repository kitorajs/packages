"use client";
import { useCallback, useState } from "react";
import { listIndex, listMove } from "@kitora/keyboard/roving";
//#region src/react/roving.ts
/** Marks a focus target of a roving list; its value is the item id. */
const ROVING_ATTR = "data-dnd-roving";
/** Which arrows move focus: one axis, or all four (a grid walks in reading order). */
const ROVING_ORIENTATIONS = [
	"vertical",
	"horizontal",
	"both"
];
/** The moves a sortable list takes: arrows and Home / End, no wrap. PageUp / PageDown stay with the page. */
const LIST_MOVES = /* @__PURE__ */ new Set([
	"next",
	"prev",
	"first",
	"last"
]);
/** The roving item a DOM event came from, if any. */
function rovingIdOf(target) {
	return target instanceof Element ? target.closest(`[data-dnd-roving]`)?.getAttribute("data-dnd-roving") ?? null : null;
}
/** One tab stop for the list `ids` (in display order); see the file header. */
function useRovingFocus(ids, options = {}) {
	const [focused, setFocused] = useState(null);
	const active = focused !== null && ids.includes(focused) ? focused : ids[0];
	const orientation = options.orientation ?? "vertical";
	const rtl = options.dir === "rtl";
	const onKeyDown = useCallback((event) => {
		if (event.defaultPrevented) return;
		const from = rovingIdOf(event.target);
		if (from === null) return;
		const move = listMove(event, {
			orientation,
			dir: rtl ? "rtl" : "ltr"
		});
		if (move === null || !LIST_MOVES.has(move)) return;
		event.preventDefault();
		const index = listIndex(move, ids.indexOf(from), { count: ids.length });
		const to = index === null ? void 0 : ids[index];
		if (to === void 0) return;
		const el = [...event.currentTarget.querySelectorAll(`[${ROVING_ATTR}]`)].find((x) => x.getAttribute(ROVING_ATTR) === to);
		setFocused(to);
		if (el instanceof HTMLElement) el.focus();
	}, [
		ids,
		orientation,
		rtl
	]);
	const onFocus = useCallback((event) => {
		const id = rovingIdOf(event.target);
		if (id !== null) setFocused(id);
	}, []);
	return {
		active,
		itemProps: useCallback((id) => {
			return {
				tabIndex: id === active ? 0 : -1,
				[ROVING_ATTR]: id
			};
		}, [active]),
		onKeyDown,
		onFocus
	};
}
//#endregion
export { ROVING_ATTR, ROVING_ORIENTATIONS, useRovingFocus };

"use client";
import * as React from "react";
import { listIndex, listMove } from "@kitora/keyboard/roving";
//#region src/keyboard/use-list-navigation.ts
/**
* The moves a dropdown takes: arrows and Home / End. PageUp / PageDown are
* left to the field (the lists are short and the old hook let them through).
*/
const LIST_MOVES = /* @__PURE__ */ new Set([
	"next",
	"prev",
	"first",
	"last"
]);
/**
* Drop-in arrow-key navigation for any list-like dropdown, on the keyboard
* kit's roving maths (`listMove` + `listIndex`): the same
* key table and wrap rule as every other list in the repo. Focus stays in the
* caller's input; the highlight is React state the caller renders. Returns:
*   - `activeIndex`     — currently highlighted item
*   - `setActiveIndex`  — set on hover so mouse + keyboard stay in sync
*   - `onKeyDown`       — spread on input/container to capture arrows
*   - `getItemRef(i)`   — attach to each item for scroll-into-view
* Keys with Ctrl, ⌘, Alt or Shift are left alone (Shift+Home selects text).
*/
function useListNavigation({ count, onSelect, resetKey, initialIndex = 0, wrap = true, orientation = "vertical" }) {
	const [activeIndex, setActiveIndex] = React.useState(initialIndex);
	const itemRefs = React.useRef([]);
	itemRefs.current.length = count;
	const lastResetKey = React.useRef(resetKey);
	React.useEffect(() => {
		if (Object.is(lastResetKey.current, resetKey)) return;
		lastResetKey.current = resetKey;
		setActiveIndex(0);
	}, [resetKey]);
	React.useEffect(() => {
		if (activeIndex >= count) setActiveIndex(Math.max(0, count - 1));
	}, [activeIndex, count]);
	const shownIndex = React.useRef(activeIndex);
	React.useEffect(() => {
		if (shownIndex.current === activeIndex) return;
		shownIndex.current = activeIndex;
		itemRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
	}, [activeIndex]);
	return {
		activeIndex,
		setActiveIndex,
		onKeyDown: React.useCallback((e) => {
			if (count === 0) return;
			if (e.key === "Enter") {
				e.preventDefault();
				onSelect(activeIndex);
				return;
			}
			const move = listMove(e, { orientation });
			if (move === null || !LIST_MOVES.has(move)) return;
			e.preventDefault();
			setActiveIndex((current) => listIndex(move, current, {
				count,
				loop: wrap
			}) ?? current);
		}, [
			count,
			wrap,
			orientation,
			onSelect,
			activeIndex
		]),
		getItemRef: React.useCallback((i) => (el) => {
			itemRefs.current[i] = el;
		}, [])
	};
}
//#endregion
export { useListNavigation };

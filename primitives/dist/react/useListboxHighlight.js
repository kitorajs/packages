"use client";
import { createListboxTypeahead, listboxGridMoveIndex, listboxMoveIndex } from "../core/listbox.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useStableCallback } from "./useStableCallback.js";
import { useItemRegistry } from "./useItemRegistry.js";
import * as React from "react";
//#region src/react/useListboxHighlight.ts
/** The element that scrolls `item`: `scroller` when it can scroll, else the nearest ancestor that can (a popup that scrolls around a list that does not). */
function scrollerOf(item, scroller) {
	if (scroller.scrollHeight > scroller.clientHeight) return scroller;
	const view = item.ownerDocument.defaultView;
	const body = item.ownerDocument.body;
	for (let node = item.parentElement; node && node !== body && node !== item.ownerDocument.documentElement; node = node.parentElement) {
		if (node.scrollHeight <= node.clientHeight) continue;
		const overflow = view?.getComputedStyle(node).overflowY;
		if (overflow === "auto" || overflow === "scroll") return node;
	}
	return scroller;
}
/** Brings `item` into view inside `scroller` (or the nearest ancestor that scrolls), keeping clear of whatever overlays its ends. */
function scrollItemIntoView(item, scroller, insetTop = 0, insetBottom = 0) {
	const target = scrollerOf(item, scroller);
	const box = target.getBoundingClientRect();
	const rect = item.getBoundingClientRect();
	const top = box.top + target.clientTop + insetTop;
	const bottom = box.top + target.clientTop + target.clientHeight - insetBottom;
	if (rect.top < top) target.scrollTop -= top - rect.top;
	else if (rect.bottom > bottom) target.scrollTop += rect.bottom - bottom;
}
/** An item's explicit index, if its meta has one. */
function metaIndex(meta) {
	return meta.index;
}
const NOTHING = {
	index: null,
	element: null
};
/** One model of which option in a list is highlighted, with DOM focus (`Select`, `Menu`) or virtual focus (`Combobox`), plus the registry of its items. */
function useListboxHighlight(options) {
	const { focus: focusMode, active, stick = "element" } = options;
	const registry = useItemRegistry();
	const [state, setState] = React.useState(NOTHING);
	const stateRef = React.useRef(NOTHING);
	const activeIndexRef = React.useRef(null);
	const highlightedRef = React.useRef(null);
	const typeahead = React.useRef(createListboxTypeahead());
	const keyboardActive = React.useRef(false);
	const latest = React.useRef(options);
	useIsoLayoutEffect(() => {
		latest.current = options;
	});
	const commit = useStableCallback((next, reason) => {
		const changedIndex = stateRef.current.index !== next.index;
		stateRef.current = next;
		activeIndexRef.current = next.index;
		highlightedRef.current = next.element;
		setState((previous) => previous.index === next.index && previous.element === next.element ? previous : next);
		if (changedIndex) latest.current.onHighlight?.(next.index, {
			reason,
			element: next.element
		});
	});
	const { getEntries } = registry;
	const elementAt = React.useCallback((index) => {
		if (index < 0) return null;
		const found = getEntries().find((entry, position) => (metaIndex(entry.meta) ?? position) === index);
		return found ? found.element : null;
	}, [getEntries]);
	const indexOf = React.useCallback((element) => {
		const entries = getEntries();
		const position = entries.findIndex((entry) => entry.element === element);
		if (position < 0) return -1;
		const entry = entries[position];
		return (entry ? metaIndex(entry.meta) : void 0) ?? position;
	}, [getEntries]);
	const count = useStableCallback(() => latest.current.getCount?.() ?? getEntries().length);
	const apply = useStableCallback((index, element, opts) => {
		const { focus = true, scroll = false, reason = "none" } = opts ?? {};
		commit({
			index,
			element
		}, reason);
		if (focusMode === "dom" && focus) {
			const target = element ?? latest.current.getFallbackFocus?.() ?? null;
			if (target && target.ownerDocument.activeElement !== target) target.focus({ preventScroll: true });
		}
		if (scroll && element) {
			const scroller = latest.current.getScroller();
			const insets = latest.current.getInsets?.();
			if (scroller) scrollItemIntoView(element, scroller, insets?.top ?? 0, insets?.bottom ?? 0);
		}
	});
	const highlightElement = React.useCallback((element, opts) => {
		if (element === null) apply(null, null, opts);
		else {
			const index = indexOf(element);
			apply(index < 0 ? null : index, element, opts);
		}
	}, [apply, indexOf]);
	const highlightIndex = React.useCallback((index, opts) => {
		if (index === null || index < 0) apply(null, null, opts);
		else apply(index, elementAt(index), opts);
	}, [apply, elementAt]);
	const move = React.useCallback((navigation, opts) => {
		const { scroll = true, reason = "keyboard", columns, ...rest } = opts ?? {};
		const total = latest.current.getCount?.() ?? getEntries().length;
		const current = activeIndexRef.current ?? -1;
		const landed = columns === void 0 ? listboxMoveIndex(navigation, current, {
			count: total,
			...rest
		}) : listboxGridMoveIndex(navigation, current, {
			count: total,
			columns,
			...rest
		});
		if (landed === null) return null;
		highlightIndex(landed < 0 ? null : landed, {
			scroll,
			reason
		});
		return landed;
	}, [highlightIndex, getEntries]);
	const reset = React.useCallback(() => {
		stateRef.current = NOTHING;
		activeIndexRef.current = null;
		highlightedRef.current = null;
		setState(NOTHING);
		typeahead.current.reset();
	}, []);
	useIsoLayoutEffect(() => {
		if (!active) reset();
	}, [active, reset]);
	const arrive = useStableCallback((element) => {
		const doc = element.ownerDocument;
		if (focusMode === "dom") {
			const parked = doc.activeElement;
			if (parked === null || parked === doc.body || parked === latest.current.getFallbackFocus?.()) element.focus({ preventScroll: true });
		}
		const scroller = latest.current.getScroller();
		const insets = latest.current.getInsets?.();
		if (scroller) scrollItemIntoView(element, scroller, insets?.top ?? 0, insets?.bottom ?? 0);
	});
	const entries = registry.entries;
	useIsoLayoutEffect(() => {
		const current = stateRef.current;
		if (current.index === null) return;
		if (stick === "index") {
			const element = elementAt(current.index);
			if (element !== current.element) {
				stateRef.current = {
					index: current.index,
					element
				};
				highlightedRef.current = element;
				setState({
					index: current.index,
					element
				});
				if (current.element === null && element) arrive(element);
			}
			return;
		}
		if (current.element === null) {
			const element = elementAt(current.index);
			if (!element) return;
			stateRef.current = {
				index: current.index,
				element
			};
			highlightedRef.current = element;
			setState({
				index: current.index,
				element
			});
			arrive(element);
			return;
		}
		const index = indexOf(current.element);
		if (index >= 0 && index !== current.index) {
			stateRef.current = {
				index,
				element: current.element
			};
			activeIndexRef.current = index;
			setState({
				index,
				element: current.element
			});
		}
	}, [
		entries,
		stick,
		elementAt,
		indexOf,
		arrive
	]);
	const positions = React.useMemo(() => new Map(entries.map((entry, position) => [entry.element, metaIndex(entry.meta) ?? position])), [entries]);
	const positionOf = React.useCallback((element) => element ? positions.get(element) ?? -1 : -1, [positions]);
	return React.useMemo(() => ({
		registry,
		activeIndex: state.index,
		activeIndexRef,
		highlighted: state.element,
		highlightedRef,
		highlightElement,
		highlightIndex,
		elementAt,
		indexOf,
		positionOf,
		count,
		move,
		typeahead,
		keyboardActive,
		reset
	}), [
		registry,
		state,
		highlightElement,
		highlightIndex,
		elementAt,
		indexOf,
		positionOf,
		count,
		move,
		reset
	]);
}
//#endregion
export { scrollItemIntoView, useListboxHighlight };

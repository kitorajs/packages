"use client";
import { observeOverflow } from "../dom/overflow-fit.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import * as React from "react";
//#region src/react/useOverflow.ts
/** The attribute a live item carries, so the hook knows which item has focus. */
const ITEM_INDEX_ATTRIBUTE = "data-overflow-index";
/** The attribute on each measuring copy of an item. */
const MEASURE_ITEM_ATTRIBUTE = "data-overflow-measure-item";
/** The attribute on the measuring copy of the reserve control. */
const MEASURE_RESERVE_ATTRIBUTE = "data-overflow-measure-more";
const MEASURE_RESERVE_PROPS = { [MEASURE_RESERVE_ATTRIBUTE]: "" };
const measureItemProps = () => ({ [MEASURE_ITEM_ATTRIBUTE]: "" });
const itemProps = (index) => ({ [ITEM_INDEX_ATTRIBUTE]: index });
/** The shown range for `fitted` items kept from the `collapseFrom` side of `count`. */
function visibleRange(count, fitted, collapseFrom) {
	const shown = Math.max(0, Math.min(count, fitted));
	return collapseFrom === "start" ? [count - shown, count] : [0, shown];
}
/**
* Fits a row of items to its box and reports what overflows: the React half of a toolbar's More menu, an `OverflowList`'s "+N", a
* collapsing breadcrumb. See the file header for the markup it expects.
*/
function useOverflow({ count, axis = "inline", shapeKey = "", collapseFrom = "end", maxVisible, getKey, onOverflowChange }) {
	const root = React.useRef(null);
	const measure = React.useRef(null);
	const reserve = React.useRef(null);
	const rootRef = React.useCallback((element) => {
		root.current = element;
	}, []);
	const measureRef = React.useCallback((element) => {
		measure.current = element;
	}, []);
	const focusReserveRef = React.useCallback((element) => {
		reserve.current = element;
	}, []);
	const [fitted, setFitted] = React.useState(() => maxVisible === void 0 ? count : Math.min(count, maxVisible));
	const focusReserveAfterFit = React.useRef(false);
	const countRef = React.useRef(count);
	useIsoLayoutEffect(() => {
		countRef.current = count;
	});
	useIsoLayoutEffect(() => {
		const container = root.current;
		const row = measure.current;
		if (!container || !row) return;
		return observeOverflow({
			container,
			axis,
			collapseFrom,
			maxVisible,
			items: () => Array.from(row.children).filter((child) => child.hasAttribute(MEASURE_ITEM_ATTRIBUTE)),
			reserve: () => Array.from(row.children).find((child) => child.hasAttribute(MEASURE_RESERVE_ATTRIBUTE)) ?? null,
			gapSource: () => row,
			onFit: (next) => {
				const active = document.activeElement;
				const holder = active instanceof HTMLElement && container.contains(active) ? active.closest(`[${ITEM_INDEX_ATTRIBUTE}]`) : null;
				const index = holder ? Number(holder.getAttribute(ITEM_INDEX_ATTRIBUTE)) : NaN;
				if (Number.isInteger(index)) {
					const [start, end] = visibleRange(countRef.current, next, collapseFrom);
					if (index < start || index >= end) focusReserveAfterFit.current = true;
				}
				setFitted(next);
			}
		});
	}, [
		shapeKey,
		axis,
		collapseFrom,
		maxVisible,
		count
	]);
	useIsoLayoutEffect(() => {
		if (!focusReserveAfterFit.current) return;
		focusReserveAfterFit.current = false;
		reserve.current?.focus();
	}, [fitted]);
	const [visibleStart, visibleEnd] = visibleRange(count, fitted, collapseFrom);
	const isHidden = (index) => index < visibleStart || index >= visibleEnd;
	const hiddenKeys = [];
	for (let index = 0; index < count; index++) {
		if (!isHidden(index)) continue;
		const key = getKey ? getKey(index) : String(index);
		if (key !== null) hiddenKeys.push(key);
	}
	const hiddenSignature = JSON.stringify(hiddenKeys);
	const latest = React.useRef({
		onOverflowChange,
		hiddenKeys
	});
	useIsoLayoutEffect(() => {
		latest.current = {
			onOverflowChange,
			hiddenKeys
		};
	});
	const reported = React.useRef(null);
	React.useEffect(() => {
		if (reported.current === hiddenSignature) return;
		if (reported.current === null && latest.current.hiddenKeys.length === 0) {
			reported.current = hiddenSignature;
			return;
		}
		reported.current = hiddenSignature;
		latest.current.onOverflowChange?.([...latest.current.hiddenKeys]);
	}, [hiddenSignature]);
	return {
		visibleCount: visibleEnd - visibleStart,
		hiddenCount: count - (visibleEnd - visibleStart),
		visibleStart,
		visibleEnd,
		isHidden,
		rootRef,
		measureRef,
		focusReserveRef,
		itemProps,
		measureItemProps,
		measureReserveProps: MEASURE_RESERVE_PROPS
	};
}
//#endregion
export { useOverflow };

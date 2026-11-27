"use client";
import { anchorShift, fixedLayout, measuredLayout, rangeOf, scrollOffsetFor, virtualRange } from "../core/virtual.js";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useScrollMetrics } from "@kitora/primitives/react";
//#region src/react/virtual.ts
/** The viewport height assumed before the scroller is measured (first render, SSR): this many rows. */
const UNMEASURED_ROWS = 12;
/** Windowing over `count` rows of `rowHeight` px; `enabled: false` mounts every row. */
function useVirtualWindow(count, rowHeight, enabled) {
	const [element, setElement] = useState(null);
	const scroll = useScrollMetrics(element, enabled);
	const ref = useCallback((next) => setElement(next), []);
	return {
		range: enabled ? virtualRange({
			count,
			rowHeight,
			scrollTop: scroll.top,
			viewport: scroll.height || rowHeight * UNMEASURED_ROWS
		}) : {
			start: 0,
			end: count,
			before: 0,
			after: 0,
			total: count * rowHeight
		},
		ref,
		element
	};
}
/** Default fixed row height (h-7, the kit's compact row). */
const DEFAULT_ROW_HEIGHT = 28;
const INDEX_ATTR = "data-index";
/** See the file header. */
function useVirtualList({ count, rowHeight = DEFAULT_ROW_HEIGHT, estimateSize, overscan = 6, scrollOffset, defaultScrollOffset = 0, onScrollOffsetChange, getItemKey }) {
	const [element, setElement] = useState(null);
	const scroll = useScrollMetrics(element);
	const measured = estimateSize !== void 0;
	const sizes = useRef(/* @__PURE__ */ new Map());
	const [measuredSizes, setMeasuredSizes] = useState(() => ({ heights: sizes.current }));
	const estimateRef = useRef(estimateSize);
	estimateRef.current = estimateSize;
	const layout = useMemo(() => measured ? measuredLayout(count, (i) => estimateRef.current?.(i) ?? rowHeight, measuredSizes.heights) : fixedLayout(count, rowHeight), [
		measured,
		count,
		rowHeight,
		measuredSizes
	]);
	const viewport = scroll.height || rowHeight * UNMEASURED_ROWS;
	const range = rangeOf(layout, scroll.top, viewport, overscan);
	const items = useMemo(() => {
		const out = [];
		for (let i = range.start; i < range.end; i++) out.push({
			index: i,
			key: getItemKey?.(i) ?? i,
			start: layout.offsetOf(i),
			size: layout.sizeOf(i)
		});
		return out;
	}, [
		range.start,
		range.end,
		layout,
		getItemKey
	]);
	const report = useRef(onScrollOffsetChange);
	report.current = onScrollOffsetChange;
	const lastTop = useRef(scroll.top);
	useEffect(() => {
		if (lastTop.current === scroll.top) return;
		lastTop.current = scroll.top;
		report.current?.(scroll.top);
	}, [scroll.top]);
	useEffect(() => {
		if (!element) return;
		if (scrollOffset !== void 0 && Math.abs(element.scrollTop - scrollOffset) >= 1) element.scrollTop = scrollOffset;
	}, [element, scrollOffset]);
	const seeded = useRef(false);
	useEffect(() => {
		if (!element || seeded.current || scrollOffset !== void 0) return;
		seeded.current = true;
		if (defaultScrollOffset > 0) element.scrollTop = defaultScrollOffset;
	}, [
		element,
		scrollOffset,
		defaultScrollOffset
	]);
	const latest = useRef({
		layout,
		element
	});
	latest.current = {
		layout,
		element
	};
	const scrollToOffset = useCallback((offset) => {
		const el = latest.current.element;
		if (!el) return;
		el.scrollTop = offset;
		report.current?.(el.scrollTop);
	}, []);
	const scrollToIndex = useCallback((index, options = {}) => {
		const el = latest.current.element;
		if (!el) return;
		scrollToOffset(scrollOffsetFor(latest.current.layout, index, options.align ?? "auto", el.scrollTop, el.clientHeight));
	}, [scrollToOffset]);
	const pendingShift = useRef(0);
	useLayoutEffect(() => {
		const el = latest.current.element;
		const shift = pendingShift.current;
		pendingShift.current = 0;
		if (!el || shift === 0) return;
		el.scrollTop += shift;
	}, [measuredSizes]);
	const observer = useRef(null);
	const observerFor = useCallback(() => {
		if (typeof ResizeObserver === "undefined") return null;
		observer.current ??= new ResizeObserver((entries) => {
			const changes = [];
			const before = latest.current.layout;
			for (const entry of entries) {
				const index = Number(entry.target.getAttribute(INDEX_ATTR));
				const height = entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height;
				if (!Number.isInteger(index) || height <= 0 || sizes.current.get(index) === height) continue;
				changes.push({
					index,
					from: sizes.current.get(index) ?? before.sizeOf(index),
					to: height
				});
				sizes.current.set(index, height);
			}
			if (changes.length === 0) return;
			const el = latest.current.element;
			if (el) pendingShift.current += anchorShift(before, el.scrollTop, changes);
			setMeasuredSizes({ heights: sizes.current });
		});
		return observer.current;
	}, []);
	useEffect(() => () => {
		observer.current?.disconnect();
		observer.current = null;
	}, []);
	const measureElement = useCallback((el) => {
		if (!el || !measured) return void 0;
		const ro = observerFor();
		ro?.observe(el);
		return () => ro?.unobserve(el);
	}, [measured, observerFor]);
	return {
		viewportRef: useCallback((next) => setElement(next), []),
		items,
		range,
		total: layout.total,
		layout,
		measured,
		scrollToIndex,
		scrollToOffset,
		measureElement
	};
}
//#endregion
export { useScrollMetrics, useVirtualList, useVirtualWindow };

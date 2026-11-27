"use client";
import { fixedLayout, scrollOffsetFor } from "../core/virtual.js";
import { useVirtualWindow } from "../react/virtual.js";
import { cn, groupLabelClass } from "./styles.js";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Fragment as Fragment$1, jsx } from "react/jsx-runtime";
//#region src/ui/virtual-options.tsx
/** The kit's compact row (`min-h-7`). */
const VIRTUAL_ROW_HEIGHT = 28;
/** Rows the window assumes are visible before the list is measured (first render, a test without layout). */
const UNMEASURED_ROWS = 12;
/** The `virtualized` prop as a config, or null when off. */
function virtualConfig(option) {
	if (!option) return null;
	return { rowHeight: option === true ? 28 : option.rowHeight ?? 28 };
}
/** Root state for the window: the highlight the root's `onItemHighlighted` reports, forgotten when the popup closes (the primitives forget theirs then). */
function useVirtualHighlight(enabled, open) {
	const [highlight, setHighlight] = useState(null);
	if (!open && highlight !== null) setHighlight(null);
	return {
		highlight,
		onHighlight: useCallback((details) => {
			if (!enabled) return;
			setHighlight(details.index < 0 ? null : {
				index: details.index,
				reason: details.reason
			});
		}, [enabled])
	};
}
/** The size of one virtual row: the height, and as the least height too (a coarse pointer's taller rows would break the fixed layout; give `rowHeight: 44`). */
function rowSize(config) {
	return {
		height: config.rowHeight,
		minHeight: config.rowHeight
	};
}
/**
* A section heading in a window: a plain row (`role="presentation"`, as in the Listbox's window), with a rule above it where the full list draws a
* separator. An unlabelled section's heading is only the rule.
*/
function VirtualHeading({ label, first, config }) {
	return /* @__PURE__ */ jsx("div", {
		role: "presentation",
		"data-virtual-heading": "",
		className: cn(groupLabelClass, !first && "border-t border-border"),
		style: rowSize(config),
		children: label
	});
}
/** A spacer standing in for rows that are not mounted: no role, out of the accessibility tree. */
function Spacer({ height, spacerRef }) {
	return /* @__PURE__ */ jsx("div", {
		ref: spacerRef,
		"aria-hidden": "true",
		"data-virtual-spacer": "",
		style: { height }
	});
}
/** The mounted window of `rows` inside the listbox it is rendered in (the listbox is the scroller). */
function VirtualRows({ rows, config, highlight, renderRow }) {
	const { rowHeight } = config;
	const count = rows.length;
	const win = useVirtualWindow(count, rowHeight, true);
	const { ref: setScroller, element: scroller } = win;
	const spacerRef = useCallback((element) => setScroller(element?.closest("[role=listbox]") ?? null), [setScroller]);
	const positionOf = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		rows.forEach((row, position) => {
			if (row.kind === "item") map.set(row.index, position);
		});
		return map;
	}, [rows]);
	const pinned = highlight === null ? -1 : positionOf.get(highlight.index) ?? -1;
	const { start, end } = win.range;
	const latest = useRef({
		start,
		end
	});
	latest.current = {
		start,
		end
	};
	useLayoutEffect(() => {
		if (!scroller || highlight === null || highlight.reason === "pointer" || pinned < 0) return;
		if (pinned >= latest.current.start && pinned < latest.current.end) return;
		const viewport = scroller.clientHeight || rowHeight * UNMEASURED_ROWS;
		scroller.scrollTop = scrollOffsetFor(fixedLayout(count, rowHeight), pinned, "auto", scroller.scrollTop, viewport);
	}, [
		scroller,
		highlight,
		pinned,
		count,
		rowHeight
	]);
	const mounted = [];
	if (pinned >= 0 && pinned < start) mounted.push(pinned);
	for (let position = start; position < end; position++) mounted.push(position);
	if (pinned >= end) mounted.push(pinned);
	const nodes = [];
	let next = 0;
	for (const position of mounted) {
		const row = rows[position];
		if (!row) continue;
		if (position > next) nodes.push(/* @__PURE__ */ jsx(Spacer, {
			height: (position - next) * rowHeight,
			spacerRef: next === 0 ? spacerRef : void 0
		}, `\u0000gap:${next}`));
		else if (next === 0) nodes.push(/* @__PURE__ */ jsx(Spacer, {
			height: 0,
			spacerRef
		}, "\0gap:0"));
		nodes.push(renderRow(row, position));
		next = position + 1;
	}
	if (next === 0) nodes.push(/* @__PURE__ */ jsx(Spacer, {
		height: count * rowHeight,
		spacerRef
	}, "\0gap:0"));
	nodes.push(/* @__PURE__ */ jsx(Spacer, { height: Math.max(0, count - next) * rowHeight }, "\0gap:end"));
	return /* @__PURE__ */ jsx(Fragment$1, { children: nodes });
}
//#endregion
export { VIRTUAL_ROW_HEIGHT, VirtualHeading, VirtualRows, rowSize, useVirtualHighlight, virtualConfig };

"use client";
import { flattenJson, openToDepth, pathKey, searchJson } from "../core/json.js";
import { findByData } from "../dom/focus.js";
import { useControllableState } from "./controllable.js";
import { useMemo, useRef, useState } from "react";
import { listMove } from "@kitora/keyboard/roving";
//#region src/react/json-tree.ts
/** The data attribute each row carries with its path key, so focus can find a row after a re-render. */
const JSON_ROW_ATTR = "data-path-key";
/** The JSON tree's behaviour without markup: open containers, search with a current match, roving focus and the WAI-ARIA tree keys. Use it to draw a tree of your own. */
function useJsonTree({ value, defaultExpandDepth = 2, expanded, defaultExpanded, onExpandedChange, query: queryProp, defaultQuery = "", onQueryChange, onSelect }) {
	const [openSet, setOpenSet] = useControllableState({
		value: expanded,
		defaultValue: () => defaultExpanded ?? openToDepth(value, defaultExpandDepth),
		onChange: onExpandedChange
	});
	const [query, setQueryState] = useControllableState({
		value: queryProp,
		defaultValue: defaultQuery,
		onChange: onQueryChange
	});
	const [matchAt, setMatchAt] = useState(0);
	const [focusKey, setFocusKey] = useState(pathKey([]));
	const treeRef = useRef(null);
	const search = useMemo(() => searchJson(value, query), [value, query]);
	const open = useMemo(() => query ? /* @__PURE__ */ new Set([...openSet, ...search.open]) : openSet, [
		openSet,
		query,
		search.open
	]);
	const lines = useMemo(() => flattenJson(value, open), [value, open]);
	const rows = useMemo(() => lines.filter((l) => !l.closing), [lines]);
	const matchIndex = search.ordered.length === 0 ? 0 : matchAt % search.ordered.length;
	const currentMatch = search.ordered[matchIndex];
	const rowEl = (key) => findByData(treeRef.current, JSON_ROW_ATTR, key);
	const toggle = (key, want) => setOpenSet((prev) => {
		const next = new Set(prev);
		if (want ?? !open.has(key)) next.add(key);
		else next.delete(key);
		return next;
	});
	const focusRow = (key) => {
		setFocusKey(key);
		requestAnimationFrame(() => rowEl(key)?.focus());
	};
	const setQuery = (next) => {
		setQueryState(next);
		setMatchAt(0);
	};
	const stepMatch = (delta) => {
		const count = search.ordered.length;
		if (count === 0) return;
		const next = (matchIndex + delta + count) % count;
		setMatchAt(next);
		const key = search.ordered[next];
		if (key) requestAnimationFrame(() => rowEl(key)?.scrollIntoView({ block: "nearest" }));
	};
	const select = (line) => onSelect?.(line.path, line.value);
	const onTreeKeyDown = (event) => {
		const index = rows.findIndex((r) => r.key === focusKey);
		const row = rows[index];
		if (!row) return;
		const go = (i) => {
			const target = rows[Math.min(Math.max(i, 0), rows.length - 1)];
			if (target) focusRow(target.key);
		};
		const move = listMove(event, { orientation: "vertical" });
		if (move === "next" || move === "prev" || move === "first" || move === "last") {
			go(move === "next" ? index + 1 : move === "prev" ? index - 1 : move === "first" ? 0 : rows.length - 1);
			event.preventDefault();
			return;
		}
		switch (event.key) {
			case "ArrowRight":
				if (row.container && !row.open) toggle(row.key, true);
				else if (row.container) go(index + 1);
				break;
			case "ArrowLeft":
				if (row.container && row.open) toggle(row.key, false);
				else if (row.path.length > 0) focusRow(pathKey(row.path.slice(0, -1)));
				break;
			case "Enter":
				if (row.container) toggle(row.key);
				select(row);
				break;
			case "*": {
				const parent = pathKey(row.path.slice(0, -1));
				setOpenSet((prev) => {
					const next = new Set(prev);
					for (const r of rows) if (r.container && pathKey(r.path.slice(0, -1)) === parent) next.add(r.key);
					return next;
				});
				break;
			}
			default: return;
		}
		event.preventDefault();
	};
	return {
		value,
		lines,
		open,
		query,
		setQuery,
		search,
		matchIndex,
		currentMatch,
		stepMatch,
		focusKey,
		setFocusKey,
		toggle,
		expandAll: () => setOpenSet(openToDepth(value, Number.POSITIVE_INFINITY)),
		collapseAll: () => setOpenSet(/* @__PURE__ */ new Set()),
		select,
		treeRef,
		onTreeKeyDown
	};
}
//#endregion
export { JSON_ROW_ATTR, useJsonTree };

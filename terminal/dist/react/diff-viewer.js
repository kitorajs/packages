"use client";
import { buildDiffRows, diffGapIds, diffLines, diffWords } from "../core/diff.js";
import { useVirtualRows } from "./use-virtual-rows.js";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/diff-viewer.tsx
const EMPTY_SET = /* @__PURE__ */ new Set();
/** The line diff of two texts plus the view state a diff viewer needs. */
function useDiff(options) {
	const { oldText, newText, algorithm, lineKey, tokenizer, context = 3, wordDiff = true } = options;
	const [modeState, setModeState] = useState(options.defaultMode ?? "unified");
	const mode = options.mode ?? modeState;
	const { onModeChange, onExpandedChange } = options;
	const setMode = useCallback((next) => {
		setModeState(next);
		onModeChange?.(next);
	}, [onModeChange]);
	const [expandedState, setExpandedState] = useState(options.defaultExpanded ?? EMPTY_SET);
	const expanded = options.expanded ?? expandedState;
	const setExpanded = useCallback((next) => {
		setExpandedState(next);
		onExpandedChange?.(next);
	}, [onExpandedChange]);
	const result = useMemo(() => diffLines(oldText, newText, {
		algorithm,
		lineKey
	}), [
		oldText,
		newText,
		algorithm,
		lineKey
	]);
	const rows = useMemo(() => buildDiffRows(result, {
		mode,
		context,
		expanded
	}), [
		result,
		mode,
		context,
		expanded
	]);
	const collapsedRows = useMemo(() => buildDiffRows(result, {
		mode: "unified",
		context
	}), [result, context]);
	const toggleGap = useCallback((gapId) => {
		if (expanded === "all") {
			setExpanded(new Set(diffGapIds(collapsedRows).filter((id) => id !== gapId)));
			return;
		}
		const next = new Set(expanded);
		if (next.has(gapId)) next.delete(gapId);
		else next.add(gapId);
		setExpanded(next);
	}, [
		expanded,
		setExpanded,
		collapsedRows
	]);
	const segmentsOf = useMemo(() => {
		const cache = /* @__PURE__ */ new Map();
		return (line) => {
			if (!wordDiff || line.pair === null || line.type === "context") return [{
				text: line.text,
				changed: false
			}];
			const [a, b] = line.type === "del" ? [line.text, line.pair] : [line.pair, line.text];
			const key = `${a}\u0000${b}`;
			let hit = cache.get(key);
			if (!hit) {
				hit = diffWords(a, b, { tokenizer });
				cache.set(key, hit);
			}
			return line.type === "del" ? hit.old : hit.new;
		};
	}, [wordDiff, tokenizer]);
	return {
		result,
		rows,
		mode,
		setMode,
		expanded,
		toggleGap,
		expandAll: useCallback(() => setExpanded("all"), [setExpanded]),
		collapseAll: useCallback(() => setExpanded(EMPTY_SET), [setExpanded]),
		hasGaps: rows.some((r) => r.kind === "gap"),
		segmentsOf,
		wordDiff
	};
}
const DiffContext = /* @__PURE__ */ createContext(null);
/** The diff state of the enclosing `DiffView.Root`. */
function useDiffContext() {
	const ctx = useContext(DiffContext);
	if (!ctx) throw new Error("DiffView parts must sit inside <DiffView.Root>");
	return ctx;
}
/** Root of the headless diff: provides the `useDiff` state to the parts and marks the region with the current layout. */
function Root({ diff, children, ...rest }) {
	return /* @__PURE__ */ jsx(DiffContext.Provider, {
		value: diff,
		children: /* @__PURE__ */ jsx("div", {
			role: "region",
			"aria-label": "Diff",
			"data-diff-mode": diff.mode,
			...rest,
			children
		})
	});
}
/** The diff's header bar; a render-prop child gets the added and removed counts, the compute time and the layout. */
function Header({ children, ...rest }) {
	const { result, mode } = useDiffContext();
	const content = typeof children === "function" ? children({
		added: result.stats.added,
		removed: result.stats.removed,
		ms: result.ms,
		mode
	}) : children;
	return /* @__PURE__ */ jsx("div", {
		"data-diff-part": "header",
		...rest,
		children: content
	});
}
/** Fixed row height default, px. */
const DIFF_ROW_HEIGHT = 20;
/** The virtualised scroller: only the visible rows (plus overscan) are in the DOM. */
function List({ rowHeight = 20, children, contentClassName, ...rest }) {
	const { rows, mode } = useDiffContext();
	const v = useVirtualRows({
		count: rows.length,
		rowHeight
	});
	const visible = [];
	for (let i = v.start; i < v.end; i++) visible.push(children(rows[i], i));
	return /* @__PURE__ */ jsx("div", {
		ref: v.ref,
		role: "table",
		"aria-label": `${mode} diff`,
		"aria-rowcount": rows.length,
		tabIndex: 0,
		"data-diff-part": "list",
		...rest,
		children: /* @__PURE__ */ jsx("div", {
			className: contentClassName,
			style: {
				height: v.totalHeight,
				position: "relative",
				minWidth: "100%"
			},
			children: /* @__PURE__ */ jsx("div", {
				role: "rowgroup",
				style: {
					position: "absolute",
					top: v.offsetTop,
					left: 0,
					right: 0,
					minWidth: "100%"
				},
				children: visible
			})
		})
	});
}
function rowType(row) {
	if (row.kind === "line") return row.line.type;
	if (row.kind === "pair") return row.left && row.right && row.left.type === "context" ? "context" : "change";
	return row.kind;
}
/** A hunk header or a collapsed gap has no cells of its own; it is one cell spanning the row (a table row must own cells). */
const SPANNING_CELL_STYLE = {
	display: "flex",
	flex: "1 1 0%",
	minWidth: 0,
	alignItems: "stretch"
};
/**
* One row: `data-kind` (hunk, gap, line, pair) and `data-type` (context, add, del, change). For
* hunk and gap rows the children are wrapped in one spanning `role="cell"` (`data-diff-part="span"`),
* so the table semantics hold whatever markup you put inside.
*/
function Row({ row, index, children, rowHeight = 20, style, ...rest }) {
	const spanning = row.kind === "hunk" || row.kind === "gap";
	return /* @__PURE__ */ jsx("div", {
		role: "row",
		"aria-rowindex": index + 1,
		"data-kind": row.kind,
		"data-type": rowType(row),
		style: {
			height: rowHeight,
			...style
		},
		...rest,
		children: spanning ? /* @__PURE__ */ jsx("div", {
			role: "cell",
			"data-diff-part": "span",
			style: SPANNING_CELL_STYLE,
			children
		}) : children
	});
}
/** A line number cell (`data-side`, `data-type`); empty for the side a line does not exist on. */
function Gutter({ line, side, ...rest }) {
	const no = line ? side === "old" ? line.oldNo : line.newNo : null;
	return /* @__PURE__ */ jsx("div", {
		role: "cell",
		"aria-label": no === null ? void 0 : `${side} line ${no}`,
		"data-side": side,
		"data-type": line?.type ?? "empty",
		...rest,
		children: no ?? ""
	});
}
/** The text of a line, split into word segments so changed words can be highlighted. */
function Cell({ line, renderToken, renderLine, changedClassName, ...rest }) {
	const { segmentsOf } = useDiffContext();
	if (!line) return /* @__PURE__ */ jsx("div", {
		role: "cell",
		"data-type": "empty",
		...rest
	});
	const segments = segmentsOf(line);
	return /* @__PURE__ */ jsx("div", {
		role: "cell",
		"data-type": line.type,
		...rest,
		children: renderLine ? renderLine(line, segments) : segments.map((seg, i) => renderToken ? renderToken(seg, line, i) : /* @__PURE__ */ jsx(WordSpan, {
			segment: seg,
			className: seg.changed ? changedClassName : void 0
		}, i))
	});
}
/** One run of text; `data-changed` marks the words that differ from the paired line. */
function WordSpan({ segment, ...rest }) {
	return /* @__PURE__ */ jsx("span", {
		"data-changed": segment.changed ? "" : void 0,
		...rest,
		children: segment.text
	});
}
/** The expand button of a collapsed unchanged region. */
function Gap({ row, children, ...rest }) {
	const { toggleGap } = useDiffContext();
	const label = `Expand ${row.count} unchanged ${row.count === 1 ? "line" : "lines"}`;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": label,
		"data-diff-part": "gap",
		onClick: () => toggleGap(row.gapId),
		...rest,
		children: typeof children === "function" ? children(row) : children ?? `⋯ ${row.count} unchanged lines`
	});
}
/** Headless text diff parts. Compose them inside `DiffView.Root diff={useDiff(…)}`. */
const DiffView = {
	Root,
	Header,
	List,
	Rows: List,
	Row,
	Gutter,
	Cell,
	WordSpan,
	Gap
};
//#endregion
export { DIFF_ROW_HEIGHT, DiffView, useDiff, useDiffContext };

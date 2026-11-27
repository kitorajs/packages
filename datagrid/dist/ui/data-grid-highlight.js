"use client";
import * as React from "react";
import { Fragment, jsx } from "react/jsx-runtime";
//#region src/ui/data-grid-highlight.tsx
/**
* <DataGridHighlight> — wraps a React subtree and highlights every
* substring matching the active search query (case-insensitive). Splits
* the query on whitespace, so `"john eng"` highlights both tokens.
*
* Two ways to use:
*
*   <DataGridHighlight>
*     {col.cell(row)}
*   </DataGridHighlight>
*
* Renderer auto-wraps cells of columns with `meta.searchable: true` when
* the active search-column selection includes that column id. Authors do
* not need to call this directly unless they're building a custom layout.
*
* The walker:
*   • wraps `string` children only (numbers, elements, fragments
*     untouched)
*   • recurses into elements but skips `<input>`, `<svg>`, `<code>`,
*     `<mark>` (already highlighted), and elements with
*     `data-no-highlight` to avoid corrupting form fields, icons, and
*     pre-formatted code
*   • short-circuits with no work when query is empty
*/
const HighlightContext = /* @__PURE__ */ React.createContext({
	query: "",
	activeColumnIds: /* @__PURE__ */ new Set()
});
/**
* Plumbs the active search query through context so deeply-nested
* `<DataGridHighlight.Text>` (or auto-wrapped cell) instances pick it
* up without prop drilling. Renderers wrap each cell once per row.
*/
function DataGridHighlightProvider({ query, activeColumnIds = null, children }) {
	const value = React.useMemo(() => ({
		query,
		activeColumnIds
	}), [query, activeColumnIds]);
	return /* @__PURE__ */ jsx(HighlightContext.Provider, {
		value,
		children
	});
}
/** Reads the nearest highlight query and active column ids. */
function useHighlightQuery() {
	return React.useContext(HighlightContext);
}
const SKIP_TAGS = /* @__PURE__ */ new Set([
	"input",
	"textarea",
	"select",
	"svg",
	"code",
	"pre",
	"mark"
]);
function highlight(text, tokens) {
	if (!tokens.length || !text) return text;
	const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
	const re = new RegExp(`(${escaped.join("|")})`, "gi");
	const parts = text.split(re);
	if (parts.length === 1) return text;
	return parts.map((part, i) => re.test(part) && i % 2 === 1 ? /* @__PURE__ */ jsx("mark", {
		className: "rounded bg-yellow-200/80 px-0.5 text-foreground dark:bg-yellow-500/40",
		children: part
	}, i) : /* @__PURE__ */ jsx(React.Fragment, { children: part }, i));
}
function walk(node, tokens) {
	if (typeof node === "string") return highlight(node, tokens);
	if (Array.isArray(node)) return node.map((c, i) => /* @__PURE__ */ jsx(React.Fragment, { children: walk(c, tokens) }, i));
	if (!React.isValidElement(node)) return node;
	const el = node;
	const tag = typeof el.type === "string" ? el.type.toLowerCase() : null;
	if (tag && SKIP_TAGS.has(tag)) return el;
	if (el.props?.["data-no-highlight"]) return el;
	if (el.props?.children == null) return el;
	return React.cloneElement(el, void 0, walk(el.props.children, tokens));
}
/**
* Wraps an arbitrary React subtree and highlights matches of the active
* search query within text descendants. Cheap when query is empty —
* returns children unchanged.
*/
function DataGridHighlight({ query, columnId, children }) {
	const ctx = useHighlightQuery();
	const q = query ?? ctx.query;
	const colGated = columnId == null || ctx.activeColumnIds == null || ctx.activeColumnIds.has(columnId);
	const tokens = React.useMemo(() => {
		if (!q || !colGated) return [];
		return q.trim().split(/\s+/).filter((t) => t.length > 0);
	}, [q, colGated]);
	if (!tokens.length) return /* @__PURE__ */ jsx(Fragment, { children });
	return /* @__PURE__ */ jsx(Fragment, { children: walk(children, tokens) });
}
//#endregion
export { DataGridHighlight, DataGridHighlightProvider, useHighlightQuery };

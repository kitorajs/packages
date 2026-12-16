"use client";
import { formatJsonPath, jsonKind, jsonPreview } from "../core/json.js";
import { useJsonTree } from "../react/json-tree.js";
import { CopyButton } from "./copy.js";
import { createContext, useContext, useState } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown, Search } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/json-viewer.tsx
/** Indent per depth level, in px. */
const INDENT_PX = 14;
/** Left inset of a row before its chevron, and of a closing bracket after the chevron column, in px. */
const ROW_INSET_PX = 6;
const CLOSE_INSET_PX = 26;
/** Strings longer than this collapse behind "… N more" by default. */
const DEFAULT_MAX_STRING = 120;
const KIND_CLASS = {
	string: "text-emerald-700 dark:text-emerald-300",
	number: "text-amber-700 dark:text-amber-300",
	boolean: "text-violet-700 dark:text-violet-300",
	null: "text-zinc-600 italic dark:text-zinc-400"
};
const JsonViewerContext = /* @__PURE__ */ createContext(null);
/** The tree state of the nearest `JsonViewer.Root`; throws outside one. */
function useJsonViewerContext() {
	const ctx = useContext(JsonViewerContext);
	if (!ctx) throw new Error("JsonViewer parts must render inside <JsonViewer.Root>");
	return ctx;
}
function JsonViewerRoot({ children, rootName, pathFormat = "js", maxStringLength = DEFAULT_MAX_STRING, className, ...options }) {
	const tree = useJsonTree(options);
	return /* @__PURE__ */ jsx(JsonViewerContext.Provider, {
		value: {
			...tree,
			rootName,
			pathFormat,
			maxStringLength
		},
		children: /* @__PURE__ */ jsx("div", {
			className: cn("overflow-hidden rounded-lg border bg-card text-[12.5px]", className),
			"data-json-viewer": "",
			"data-searching": tree.query ? "" : void 0,
			children
		})
	});
}
function JsonViewerToolbar({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-8 items-center gap-1 border-b bg-muted/40 px-1.5", className),
		children
	});
}
function JsonViewerSearch({ placeholder = "Search keys and values", className }) {
	const { query, setQuery, stepMatch } = useJsonViewerContext();
	return /* @__PURE__ */ jsxs("label", {
		className: cn("flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-md px-1.5 focus-within:bg-background focus-within:ring-1 focus-within:ring-ring", className),
		children: [/* @__PURE__ */ jsx(Search, {
			className: "size-3.5 shrink-0 text-muted-foreground",
			"aria-hidden": true
		}), /* @__PURE__ */ jsx("input", {
			value: query,
			onChange: (e) => setQuery(e.target.value),
			onKeyDown: (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					stepMatch(e.shiftKey ? -1 : 1);
				} else if (e.key === "Escape" && query) {
					e.preventDefault();
					setQuery("");
				}
			},
			placeholder,
			"aria-label": "Search JSON",
			className: "h-6 min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
		})]
	});
}
/** "2 of 5" / "No matches" while a query is set; nothing otherwise. */
function JsonViewerMatchCount({ className }) {
	const { query, search, matchIndex } = useJsonViewerContext();
	if (!query) return null;
	return /* @__PURE__ */ jsx("span", {
		className: cn("shrink-0 px-1 text-[11.5px] text-muted-foreground tabular-nums", className),
		"aria-live": "polite",
		"data-match-count": "",
		children: search.ordered.length === 0 ? "No matches" : `${matchIndex + 1} of ${search.ordered.length}`
	});
}
function ToolButton({ label, onClick, children, className }) {
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-xs",
			"aria-label": label,
			onClick,
			className: cn("shrink-0 text-muted-foreground", className),
			children
		})
	});
}
function JsonViewerExpandAll({ className }) {
	const { expandAll } = useJsonViewerContext();
	return /* @__PURE__ */ jsx(ToolButton, {
		label: "Expand all",
		onClick: expandAll,
		className,
		children: /* @__PURE__ */ jsx(ChevronsUpDown, {
			className: "size-3.5",
			"aria-hidden": true
		})
	});
}
function JsonViewerCollapseAll({ className }) {
	const { collapseAll } = useJsonViewerContext();
	return /* @__PURE__ */ jsx(ToolButton, {
		label: "Collapse all",
		onClick: collapseAll,
		className,
		children: /* @__PURE__ */ jsx(ChevronsDownUp, {
			className: "size-3.5",
			"aria-hidden": true
		})
	});
}
function JsonViewerCopyAll({ label = "Copy JSON", className }) {
	const { value } = useJsonViewerContext();
	return /* @__PURE__ */ jsx(CopyButton, {
		value: () => JSON.stringify(value, null, 2),
		label,
		className
	});
}
/** Marks a kit-drawn node row; the tree reads it (with `data-path-key`) to select the clicked row. */
const JSON_ROW_ATTR = "data-json-row";
function JsonViewerTree({ maxHeight, className, rowClassName, renderRow, renderActions }) {
	const ctx = useJsonViewerContext();
	const onRowClick = (event) => {
		const rowEl = event.target instanceof Element ? event.target.closest(`[${JSON_ROW_ATTR}]`) : null;
		const key = rowEl && event.currentTarget.contains(rowEl) ? rowEl.getAttribute("data-path-key") : null;
		const line = key === null ? void 0 : ctx.lines.find((l) => l.key === key && !l.closing);
		if (!line) return;
		ctx.setFocusKey(line.key);
		ctx.select(line);
	};
	return /* @__PURE__ */ jsx("div", {
		ref: ctx.treeRef,
		dir: "ltr",
		role: "tree",
		tabIndex: -1,
		"aria-label": ctx.rootName ?? "JSON",
		onKeyDown: ctx.onTreeKeyDown,
		onClick: onRowClick,
		className: cn("overflow-auto py-1 font-mono leading-[1.55]", className),
		style: maxHeight ? { maxHeight } : void 0,
		children: ctx.lines.map((line) => line.closing ? /* @__PURE__ */ jsxs("div", {
			"aria-hidden": true,
			className: "flex min-h-5 items-center text-muted-foreground",
			style: { paddingLeft: `${line.depth * INDENT_PX + CLOSE_INSET_PX}px` },
			children: [Array.isArray(line.value) ? "]" : "}", line.last ? "" : ","]
		}, line.key) : renderRow ? /* @__PURE__ */ jsx("div", { children: renderRow(line, ctx) }, line.key) : /* @__PURE__ */ jsx(JsonViewerRow, {
			line,
			className: rowClassName,
			renderActions
		}, line.key))
	});
}
function JsonViewerRow({ line, className, renderActions }) {
	const { rootName, focusKey, setFocusKey, search, currentMatch, pathFormat, maxStringLength, toggle } = useJsonViewerContext();
	const [full, setFull] = useState(false);
	const last = line.path[line.path.length - 1];
	const label = line.path.length === 0 ? rootName : last;
	const kind = jsonKind(line.value);
	const focused = line.key === focusKey;
	const match = search.matches.has(line.key);
	const current = line.key === currentMatch;
	const onToggle = () => toggle(line.key);
	const valueText = line.container ? "" : JSON.stringify(line.value);
	const tip = `${label === void 0 ? "" : `${typeof label === "number" ? label : JSON.stringify(label)}: `}${line.container ? line.open ? kind === "array" ? "[" : "{" : jsonPreview(line.value) : typeof line.value === "string" && valueText.length > maxStringLength && !full ? `${valueText.slice(0, maxStringLength)}…` : valueText}`;
	const actions = renderActions === null ? null : renderActions ? renderActions(line) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(CopyButton, {
		value: formatJsonPath(line.path, pathFormat),
		label: "Copy path",
		showText: true,
		className: "h-5 px-1 font-sans text-[11px]"
	}), /* @__PURE__ */ jsx(CopyButton, {
		value: () => typeof line.value === "string" ? line.value : JSON.stringify(line.value, null, 2),
		label: "Copy value",
		className: "h-5 px-1"
	})] });
	return /* @__PURE__ */ jsxs("div", {
		role: "treeitem",
		"aria-level": line.depth + 1,
		"aria-expanded": line.container ? line.open : void 0,
		"aria-selected": focused,
		tabIndex: focused ? 0 : -1,
		"data-path-key": line.key,
		"data-match": match ? "" : void 0,
		"data-current-match": current ? "" : void 0,
		"data-kind": kind,
		onFocus: () => setFocusKey(line.key),
		[JSON_ROW_ATTR]: "",
		className: cn("group/row flex min-h-6 items-center gap-1 pr-1 outline-none hover:bg-accent/50 focus-visible:bg-accent focus-visible:shadow-[inset_2px_0_0] focus-visible:shadow-ring", match && "bg-amber-400/15", current && "bg-amber-400/30", className),
		style: { paddingLeft: `${line.depth * INDENT_PX + ROW_INSET_PX}px` },
		children: [
			line.container ? /* @__PURE__ */ jsx("button", {
				type: "button",
				tabIndex: -1,
				"aria-hidden": true,
				onClick: (e) => {
					e.stopPropagation();
					onToggle();
				},
				className: "inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground",
				children: /* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3 transition-transform", line.open && "rotate-90") })
			}) : /* @__PURE__ */ jsx("span", {
				className: "w-4 shrink-0",
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsxs(TruncatedText, {
				measure: "rest",
				content: tip,
				className: "flex-1",
				children: [
					label !== void 0 ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
						className: typeof label === "number" ? "text-muted-foreground tabular-nums" : "text-blue-800 dark:text-blue-200",
						children: typeof label === "number" ? label : JSON.stringify(label)
					}), /* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: ": "
					})] }) : null,
					line.container ? line.open ? /* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: kind === "array" ? "[" : "{"
					}) : /* @__PURE__ */ jsx("button", {
						type: "button",
						tabIndex: -1,
						onClick: (e) => (e.stopPropagation(), onToggle()),
						className: "text-muted-foreground hover:text-foreground",
						children: jsonPreview(line.value)
					}) : /* @__PURE__ */ jsx(Primitive, {
						value: line.value,
						kind,
						full,
						onExpand: () => setFull(true),
						max: maxStringLength
					}),
					!line.container && !line.last ? /* @__PURE__ */ jsx("span", {
						className: "text-muted-foreground",
						children: ","
					}) : null
				]
			}),
			line.container && line.open ? /* @__PURE__ */ jsx("span", {
				className: "text-[11px] text-muted-foreground tabular-nums",
				children: jsonPreview(line.value).slice(1, -1)
			}) : null,
			actions ? /* @__PURE__ */ jsx("span", {
				className: "flex shrink-0 items-center opacity-0 group-hover/row:opacity-100 group-focus-visible/row:opacity-100",
				children: actions
			}) : null
		]
	});
}
function Primitive({ value, kind, full, onExpand, max }) {
	const text = JSON.stringify(value);
	const long = typeof value === "string" && text.length > max && !full;
	return /* @__PURE__ */ jsxs("span", {
		className: KIND_CLASS[kind],
		children: [long ? text.slice(0, max) : text, long ? /* @__PURE__ */ jsxs("button", {
			type: "button",
			tabIndex: -1,
			onClick: (e) => (e.stopPropagation(), onExpand()),
			className: "ml-0.5 rounded bg-muted px-1 font-sans text-[10.5px] text-muted-foreground hover:text-foreground",
			children: [
				"…",
				text.length - max,
				" more"
			]
		}) : null]
	});
}
/** The preset: Root › Toolbar (Search, MatchCount, ExpandAll, CollapseAll, CopyAll) › Tree. Built only from the public parts. */
function JsonViewerPreset({ toolbar = true, maxHeight, className, classNames, ...rootProps }) {
	return /* @__PURE__ */ jsxs(JsonViewerRoot, {
		...rootProps,
		className: cn(className, classNames?.root),
		children: [toolbar ? /* @__PURE__ */ jsxs(JsonViewerToolbar, {
			className: classNames?.toolbar,
			children: [
				/* @__PURE__ */ jsx(JsonViewerSearch, { className: classNames?.search }),
				/* @__PURE__ */ jsx(JsonViewerMatchCount, {}),
				/* @__PURE__ */ jsx(JsonViewerExpandAll, {}),
				/* @__PURE__ */ jsx(JsonViewerCollapseAll, {}),
				/* @__PURE__ */ jsx(JsonViewerCopyAll, {})
			]
		}) : null, /* @__PURE__ */ jsx(JsonViewerTree, {
			maxHeight,
			className: classNames?.tree,
			rowClassName: classNames?.row
		})]
	});
}
/** A collapsible, searchable JSON tree with copy path and copy value on each row and the WAI-ARIA tree keys. Compose your own from `JsonViewer.Root`, `Toolbar`, `Search`, `MatchCount`, `ExpandAll`, `CollapseAll`, `CopyAll`, `Tree` and `Row`. */
const JsonViewer = /* @__PURE__ */ Object.assign(JsonViewerPreset, {
	Root: JsonViewerRoot,
	Toolbar: JsonViewerToolbar,
	Search: JsonViewerSearch,
	MatchCount: JsonViewerMatchCount,
	ExpandAll: JsonViewerExpandAll,
	CollapseAll: JsonViewerCollapseAll,
	CopyAll: JsonViewerCopyAll,
	Tree: JsonViewerTree,
	Row: JsonViewerRow
});
//#endregion
export { JsonViewer, useJsonViewerContext };

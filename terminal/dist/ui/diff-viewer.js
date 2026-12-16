"use client";
import { DiffView, useDiff, useDiffContext } from "../react/diff-viewer.js";
import { useDefaultLocale, useHydrated } from "@kitora/primitives/react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ChevronsDownUp, ChevronsUpDown, Columns2, FileDiff, Rows3 } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/diff-viewer.tsx
/** Row background per line type; the word highlight sits on top of it. */
const DIFF_TONE = {
	add: "bg-emerald-500/10 dark:bg-emerald-400/10",
	del: "bg-rose-500/10 dark:bg-rose-400/10",
	addGutter: "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300",
	delGutter: "bg-rose-500/15 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300",
	addWord: "rounded-[2px] bg-emerald-500/30 dark:bg-emerald-400/30",
	delWord: "rounded-[2px] bg-rose-500/30 dark:bg-rose-400/30",
	empty: "bg-muted/40"
};
const lineTone = (type) => type === "add" ? DIFF_TONE.add : type === "del" ? DIFF_TONE.del : void 0;
const gutterTone = (type) => type === "add" ? DIFF_TONE.addGutter : type === "del" ? DIFF_TONE.delGutter : void 0;
const wordTone = (type) => type === "add" ? DIFF_TONE.addWord : DIFF_TONE.delWord;
const sign = (type) => type === "add" ? "+" : type === "del" ? "−" : " ";
const GUTTER = "shrink-0 select-none px-2 text-right tabular-nums text-muted-foreground";
const CELL = "min-w-0 flex-1 whitespace-pre pr-4";
/** The `Unified | Split` segmented toggle, reading and writing the enclosing diff's mode. */
function DiffModeToggle({ className }) {
	const { mode, setMode } = useDiffContext();
	const item = (value, label, icon) => /* @__PURE__ */ jsxs("button", {
		type: "button",
		role: "radio",
		"aria-checked": mode === value,
		onClick: () => setMode(value),
		className: cn("inline-flex h-6 items-center gap-1 rounded px-2 text-[12px] text-muted-foreground transition-colors hover:text-foreground", mode === value && "bg-background text-foreground shadow-sm"),
		children: [icon, label]
	});
	return /* @__PURE__ */ jsxs("div", {
		role: "radiogroup",
		"aria-label": "Diff layout",
		className: cn("inline-flex h-7 items-center rounded-md bg-muted p-0.5", className),
		children: [item("unified", "Unified", /* @__PURE__ */ jsx(Rows3, { className: "size-3.5" })), item("split", "Split", /* @__PURE__ */ jsx(Columns2, { className: "size-3.5" }))]
	});
}
/** "+12 −4" in tabular figures. */
function DiffStatsBadge({ added, removed, className }) {
	const locale = useDefaultLocale();
	return /* @__PURE__ */ jsxs("span", {
		className: cn("inline-flex items-center gap-1.5 font-mono text-[12px] tabular-nums", className),
		children: [/* @__PURE__ */ jsxs("span", {
			className: "text-emerald-700 dark:text-emerald-400",
			children: ["+", added.toLocaleString(locale)]
		}), /* @__PURE__ */ jsxs("span", {
			className: "text-rose-700 dark:text-rose-400",
			children: ["−", removed.toLocaleString(locale)]
		})]
	});
}
/** The width of a line-number gutter that fits the larger file's last line number (min 3 digits) plus padding. */
function diffGutterWidth(oldLineCount, newLineCount) {
	return `calc(${Math.max(3, String(Math.max(oldLineCount, newLineCount)).length)}ch + 1rem)`;
}
/** The preset's row (hunk header, collapsed gap, unified line or split pair), for a `DiffView.List` of your own. */
function DiffViewerRow({ row, index, gutterWidth, classNames: cls = {}, renderToken, renderLine, rowHeight = 20 }) {
	const locale = useDefaultLocale();
	const base = cn("flex w-full items-stretch leading-5", cls.row);
	const cell = (line, extra) => /* @__PURE__ */ jsx(DiffView.Cell, {
		line,
		renderToken,
		renderLine,
		changedClassName: cn(wordTone(line?.type), cls.changedWord),
		className: cn(CELL, extra, cls.cell)
	});
	if (row.kind === "hunk") return /* @__PURE__ */ jsx(DiffView.Row, {
		row,
		index,
		rowHeight,
		className: cn(base, "bg-sky-500/10 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300", cls.hunk),
		children: /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "flex-1 whitespace-pre px-3",
			children: row.header
		})
	});
	if (row.kind === "gap") return /* @__PURE__ */ jsx(DiffView.Row, {
		row,
		index,
		rowHeight,
		className: cn(base, "bg-muted/50", cls.gap),
		children: /* @__PURE__ */ jsxs(DiffView.Gap, {
			row,
			className: "flex w-full items-center gap-2 px-3 text-left text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
			children: [/* @__PURE__ */ jsx(ChevronsUpDown, { className: "size-3.5" }), /* @__PURE__ */ jsxs("span", {
				className: "tabular-nums",
				children: [row.count.toLocaleString(locale), " unchanged lines"]
			})]
		})
	});
	if (row.kind === "line") {
		const { line } = row;
		return /* @__PURE__ */ jsxs(DiffView.Row, {
			row,
			index,
			rowHeight,
			className: cn(base, lineTone(line.type)),
			children: [
				/* @__PURE__ */ jsx(DiffView.Gutter, {
					line,
					side: "old",
					style: { width: gutterWidth },
					className: cn(GUTTER, gutterTone(line.type), cls.gutter)
				}),
				/* @__PURE__ */ jsx(DiffView.Gutter, {
					line,
					side: "new",
					style: { width: gutterWidth },
					className: cn(GUTTER, gutterTone(line.type), cls.gutter)
				}),
				/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: cn("w-5 shrink-0 select-none text-center", line.type === "add" ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"),
					children: sign(line.type)
				}),
				cell(line)
			]
		});
	}
	const half = (line, side) => /* @__PURE__ */ jsxs("div", {
		className: cn("flex w-1/2 min-w-0 overflow-hidden", line ? lineTone(line.type) : DIFF_TONE.empty, side === "new" && "border-l"),
		children: [
			/* @__PURE__ */ jsx(DiffView.Gutter, {
				line,
				side,
				style: { width: gutterWidth },
				className: cn(GUTTER, line && gutterTone(line.type), cls.gutter)
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "w-4 shrink-0 select-none text-center text-muted-foreground",
				children: line ? sign(line.type) : ""
			}),
			line ? /* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				render: (p) => /* @__PURE__ */ jsx(DiffView.Cell, {
					line,
					renderToken,
					renderLine,
					changedClassName: cn(wordTone(line.type), cls.changedWord),
					...p
				}),
				className: cn(CELL, "whitespace-pre", cls.cell),
				children: line.text
			}) : cell(line)
		]
	});
	return /* @__PURE__ */ jsxs(DiffView.Row, {
		row,
		index,
		rowHeight,
		className: base,
		children: [half(row.left, "old"), half(row.right, "new")]
	});
}
/** The styled diff viewer: header (file, +/− stats, timing, expand all, layout toggle) over a virtualised list. */
function DiffViewer(props) {
	const diff = useDiff(props);
	const locale = useDefaultLocale();
	const hydrated = useHydrated();
	const gutterWidth = diffGutterWidth(diff.result.oldLines.length, diff.result.newLines.length);
	const { className, classNames: cls = {}, fileName, oldFileName, hideHeader, showTiming, actions } = props;
	const title = oldFileName && fileName && oldFileName !== fileName ? `${oldFileName} → ${fileName}` : fileName ?? oldFileName;
	return /* @__PURE__ */ jsxs(DiffView.Root, {
		diff,
		className: cn("flex min-h-0 flex-1 flex-col overflow-hidden bg-background font-mono text-[12px] text-foreground", className, cls.root),
		children: [hideHeader ? null : /* @__PURE__ */ jsx(DiffView.Header, {
			className: cn("flex h-9 shrink-0 items-center gap-2 border-b bg-muted/30 px-2 font-sans", cls.header),
			children: ({ added, removed, ms }) => /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(FileDiff, { className: "size-3.5 shrink-0 text-muted-foreground" }),
				title ? /* @__PURE__ */ jsx(TruncatedText, {
					className: "font-mono text-[12px] font-medium",
					children: title
				}) : null,
				/* @__PURE__ */ jsx(DiffStatsBadge, {
					added,
					removed
				}),
				showTiming ? /* @__PURE__ */ jsxs("span", {
					className: "text-[11px] tabular-nums text-muted-foreground",
					children: [hydrated ? ms < 1 ? "<1" : Math.round(ms).toLocaleString(locale) : "–", " ms"]
				}) : null,
				/* @__PURE__ */ jsx("span", { className: "flex-1" }),
				actions,
				diff.hasGaps || diff.expanded === "all" ? /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: diff.expanded === "all" ? diff.collapseAll : diff.expandAll,
					className: "inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground",
					children: [diff.expanded === "all" ? /* @__PURE__ */ jsx(ChevronsDownUp, { className: "size-3.5" }) : /* @__PURE__ */ jsx(ChevronsUpDown, { className: "size-3.5" }), diff.expanded === "all" ? "Collapse" : "Expand all"]
				}) : null,
				/* @__PURE__ */ jsx(DiffModeToggle, {})
			] })
		}), /* @__PURE__ */ jsx(DiffView.List, {
			rowHeight: props.rowHeight,
			className: cn("min-h-0 flex-1 overflow-auto focus-visible:outline-none", cls.list),
			children: (row, index) => /* @__PURE__ */ jsx(DiffViewerRow, {
				row,
				index,
				gutterWidth,
				classNames: cls,
				renderToken: props.renderToken,
				renderLine: props.renderLine,
				rowHeight: props.rowHeight
			}, row.key)
		})]
	});
}
//#endregion
export { DIFF_TONE, DiffModeToggle, DiffStatsBadge, DiffViewer, DiffViewerRow, diffGutterWidth };

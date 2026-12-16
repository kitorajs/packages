"use client";
import { formatTreeDiffValue } from "../core/tree-diff.js";
import { TreeDiffView, useTreeDiff, useTreeDiffContext } from "../react/tree-diff.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, ChevronRight, ChevronUp, ChevronsDownUp, ChevronsUpDown, MoveRight } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { IconName } from "@kitora/ui/icon-name";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/tree-diff.tsx
/** Status colours shared by rows, badges and the legend. */
const TREE_DIFF_TONE = {
	added: {
		row: "bg-emerald-500/10 dark:bg-emerald-400/10",
		text: "text-emerald-700 dark:text-emerald-300",
		mark: "+"
	},
	removed: {
		row: "bg-rose-500/10 dark:bg-rose-400/10",
		text: "text-rose-700 dark:text-rose-300",
		mark: "−"
	},
	changed: {
		row: "bg-amber-500/10 dark:bg-amber-400/10",
		text: "text-amber-700 dark:text-amber-300",
		mark: "~"
	},
	moved: {
		row: "bg-sky-500/10 dark:bg-sky-400/10",
		text: "text-sky-700 dark:text-sky-300",
		mark: "↕"
	},
	unchanged: {
		row: "",
		text: "text-muted-foreground",
		mark: ""
	}
};
/** "+3 −1 ~2 ↕1" change counts. */
function TreeDiffCountBadges({ counts, className }) {
	const items = [
		[
			"added",
			counts.added,
			"added"
		],
		[
			"removed",
			counts.removed,
			"removed"
		],
		[
			"changed",
			counts.changed,
			"changed"
		],
		[
			"moved",
			counts.moved,
			"moved"
		]
	];
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex items-center gap-2 font-mono text-[12px] tabular-nums", className),
		children: items.map(([status, n, label]) => n > 0 || status !== "moved" ? /* @__PURE__ */ jsx(IconName, {
			label: `${n} ${label}`,
			hint: true,
			children: /* @__PURE__ */ jsxs("span", {
				className: cn(n === 0 ? "text-muted-foreground" : TREE_DIFF_TONE[status].text),
				children: [TREE_DIFF_TONE[status].mark, n]
			})
		}, status) : null)
	});
}
const BTN = "inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40 disabled:hover:bg-transparent";
/** The toolbar of the preset, also usable inside your own `TreeDiffView.Root`. */
function TreeDiffToolbar({ title, actions, className }) {
	const d = useTreeDiffContext();
	const total = d.changeIds.length;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-9 shrink-0 items-center gap-2 border-b bg-muted/30 px-2 text-[12px]", className),
		children: [
			title ? /* @__PURE__ */ jsx(TruncatedText, {
				className: "font-mono font-medium",
				children: title
			}) : null,
			/* @__PURE__ */ jsx(TreeDiffView.Counts, { children: (counts) => /* @__PURE__ */ jsx(TreeDiffCountBadges, { counts }) }),
			/* @__PURE__ */ jsx("span", { className: "flex-1" }),
			actions,
			/* @__PURE__ */ jsxs("label", {
				className: "inline-flex h-7 cursor-pointer select-none items-center gap-1.5 rounded-md px-2 text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ jsx("input", {
					type: "checkbox",
					className: "size-3.5 accent-foreground",
					checked: d.onlyChanges,
					onChange: (e) => d.setOnlyChanges(e.target.checked)
				}), "Only changes"]
			}),
			/* @__PURE__ */ jsx(IconName, {
				label: d.expanded.size > 0 ? "Collapse all" : "Expand all",
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					className: BTN,
					onClick: d.expanded.size > 0 ? d.collapseAll : d.expandAll,
					"aria-label": d.expanded.size > 0 ? "Collapse all" : "Expand all",
					children: d.expanded.size > 0 ? /* @__PURE__ */ jsx(ChevronsDownUp, { className: "size-3.5" }) : /* @__PURE__ */ jsx(ChevronsUpDown, { className: "size-3.5" })
				})
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "flex items-center",
				children: [
					/* @__PURE__ */ jsx(IconName, {
						label: "Previous change (p)",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							className: BTN,
							onClick: d.prev,
							disabled: total === 0,
							"aria-label": "Previous change",
							children: /* @__PURE__ */ jsx(ChevronUp, { className: "size-3.5" })
						})
					}),
					/* @__PURE__ */ jsx("span", {
						className: "min-w-12 text-center font-mono tabular-nums text-muted-foreground",
						children: total === 0 ? "0" : `${d.changeIndex >= 0 ? d.changeIndex + 1 : "–"}/${total}`
					}),
					/* @__PURE__ */ jsx(IconName, {
						label: "Next change (n)",
						children: /* @__PURE__ */ jsx("button", {
							type: "button",
							className: BTN,
							onClick: d.next,
							disabled: total === 0,
							"aria-label": "Next change",
							children: /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5" })
						})
					})
				]
			})
		]
	});
}
/** A value preview cut to its cell; the whole preview shows in the tooltip on pointer rest or row focus. */
function CutValue({ row, side, format, className }) {
	const value = (side ?? (row.node.status === "removed" ? "old" : "new")) === "old" ? row.node.oldValue : row.node.newValue;
	const text = format ? format(value, row) : formatTreeDiffValue(value);
	return /* @__PURE__ */ jsx(TruncatedText, {
		measure: "rest",
		render: (p) => /* @__PURE__ */ jsx(TreeDiffView.Value, {
			row,
			side,
			format,
			...p
		}),
		className,
		children: text
	});
}
/** One styled row: indent, chevron, key, and the value (old → new for a change). */
function TreeDiffRowView({ row, index, classNames: cls = {}, formatValue, rowHeight }) {
	const { status, kind, children } = row.node;
	const tone = TREE_DIFF_TONE[status];
	const showBoth = status === "changed" && (children.length === 0 || kind === "value");
	return /* @__PURE__ */ jsxs(TreeDiffView.Row, {
		row,
		index,
		rowHeight,
		className: cn("flex w-full cursor-default items-center gap-1 whitespace-pre pr-3 leading-[22px] data-[active]:ring-1 data-[active]:ring-inset data-[active]:ring-ring hover:bg-muted/50", (status !== "changed" || children.length === 0 || row.node.moved) && tone.row, cls.row),
		style: { paddingLeft: 6 + row.depth * 14 },
		children: [
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: cn("w-3 shrink-0 select-none text-center", tone.text),
				children: tone.mark
			}),
			/* @__PURE__ */ jsx(TreeDiffView.Toggle, {
				row,
				className: "inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
				children: (open) => open ? /* @__PURE__ */ jsx(ChevronDown, { className: "size-3" }) : /* @__PURE__ */ jsx(ChevronRight, { className: "size-3" })
			}),
			/* @__PURE__ */ jsxs("span", {
				className: "shrink-0",
				children: [/* @__PURE__ */ jsx(TreeDiffView.Key, {
					row,
					className: cn("data-[index]:text-muted-foreground", status === "unchanged" ? "text-foreground/80" : tone.text, cls.key)
				}), /* @__PURE__ */ jsx("span", {
					className: "text-muted-foreground",
					children: ":"
				})]
			}),
			showBoth ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(CutValue, {
					row,
					side: "old",
					format: formatValue,
					className: cn("rounded-[2px] bg-rose-500/15 px-0.5 text-rose-800 line-through decoration-rose-500/50 dark:text-rose-300", cls.value)
				}),
				/* @__PURE__ */ jsx(MoveRight, {
					"aria-label": "becomes",
					className: "size-3 shrink-0 text-muted-foreground"
				}),
				/* @__PURE__ */ jsx(CutValue, {
					row,
					side: "new",
					format: formatValue,
					className: cn("rounded-[2px] bg-emerald-500/15 px-0.5 text-emerald-800 dark:text-emerald-300", cls.value)
				})
			] }) : /* @__PURE__ */ jsx(CutValue, {
				row,
				format: formatValue,
				className: cn(kind === "value" ? "text-foreground" : "text-muted-foreground", status === "removed" && "line-through decoration-rose-500/50", cls.value)
			}),
			row.node.moved || status === "moved" ? /* @__PURE__ */ jsxs("span", {
				className: "ml-1 shrink-0 rounded bg-sky-500/15 px-1 text-[10px] text-sky-700 dark:text-sky-300",
				children: ["moved from ", row.node.oldIndex]
			}) : null,
			kind !== "value" && status === "changed" && !row.expanded ? /* @__PURE__ */ jsx(TreeDiffCountBadges, {
				counts: row.node.counts,
				className: "ml-1 text-[11px]"
			}) : null
		]
	});
}
/** The styled tree diff. Pass `oldText`/`newText` (+ `parser`) or `oldValue`/`newValue`. */
function TreeDiff(props) {
	const diff = useTreeDiff(props);
	const { className, classNames: cls = {}, title, hideToolbar, actions, formatValue } = props;
	const rowHeight = props.rowHeight ?? 22;
	return /* @__PURE__ */ jsxs(TreeDiffView.Root, {
		diff,
		className: cn("flex min-h-0 flex-1 flex-col overflow-hidden bg-background font-mono text-[12px] text-foreground", className, cls.root),
		children: [
			hideToolbar ? null : /* @__PURE__ */ jsx(TreeDiffToolbar, {
				title,
				actions,
				className: cn("font-sans", cls.toolbar)
			}),
			diff.error ? /* @__PURE__ */ jsxs("div", {
				role: "alert",
				className: "m-2 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-1.5 text-rose-700 dark:text-rose-300",
				children: ["Could not parse the ", diff.error]
			}) : null,
			/* @__PURE__ */ jsx(TreeDiffView.List, {
				rowHeight,
				className: cn("min-h-0 flex-1 overflow-auto py-1 focus-visible:outline-none", cls.list),
				empty: diff.error ? null : /* @__PURE__ */ jsx("div", {
					className: "px-3 py-2 font-sans text-muted-foreground",
					children: diff.onlyChanges ? "No changes." : "Both documents are empty."
				}),
				children: (row, index) => /* @__PURE__ */ jsx(TreeDiffRowView, {
					row,
					index,
					classNames: cls,
					formatValue,
					rowHeight
				}, row.node.id)
			})
		]
	});
}
//#endregion
export { TREE_DIFF_TONE, TreeDiff, TreeDiffCountBadges, TreeDiffRowView, TreeDiffToolbar };

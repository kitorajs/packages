"use client";
import { useDataGrid } from "../provider.js";
import { RowActionsMenu } from "../actions/row-actions-menu.js";
import { useRowContextMenu } from "../actions/use-row-context-menu.js";
import { isOpenRowKey, openRowKeys } from "../keyboard/open-key.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
import { TruncatedText } from "@kitora/ui/truncate";
import { DndProvider, ROVING_ATTR, stackedPreview, useDraggable, useDroppable, useRovingFocus } from "@kitora/dnd";
import { Checkbox } from "@kitora/ui/checkbox";
//#region src/layouts/kanban-layout.tsx
/**
* Kanban layout — groups rows by an arbitrary key and lets the user drag
* cards between columns. Drop dispatches `mutators.updateRow(id, patchFor(key))`
* for every moved card.
*
* Built on the DnD kit (`@kitora/dnd`): columns are container targets, cards
* are draggables (no in-column order: a column's order is the data's).
* A selected card drags the whole selection (a stack with a count badge).
* Keyboard: Tab reaches the board once, arrows walk the cards, Space picks
* one up, arrows step between columns, Space drops, Escape cancels; the
* kit announces each step.
*/
function kanbanLayout(options) {
	return {
		id: "kanban",
		label: "Kanban",
		render: (ctx) => /* @__PURE__ */ jsx(KanbanRender, {
			ctx,
			options
		})
	};
}
function KanbanRender({ ctx, options }) {
	const { rows, columns, loading, fetching, getRowId, emptyState, loadingState, isSelected, toggleSelected, onRowClick, rightMenuActions, contextMenuActions, rowAccent } = ctx;
	const { mutators } = useDataGrid();
	const headlineCol = columns.find((c) => c.id === options.headlineColumnId) ?? columns[0];
	const subheadCol = options.subheadColumnId ? columns.find((c) => c.id === options.subheadColumnId) : void 0;
	const rowIdsInView = rows.map((r) => getRowId(r));
	const selection = (id) => {
		const selected = rowIdsInView.filter((rid) => isSelected(rid));
		return selected.includes(id) ? selected : [id];
	};
	const onMove = (op) => {
		const key = op.to.container;
		if (key === op.from.container || !mutators.updateRow) return;
		const patch = options.patchFor(key);
		for (const id of op.ids) mutators.updateRow(id, patch);
	};
	const roving = useRovingFocus(rowIdsInView);
	const preview = React.useMemo(() => ({
		renderPreview: stackedPreview(),
		indicator: "none"
	}), []);
	if (loading) return /* @__PURE__ */ jsx(Fragment, { children: loadingState });
	if (rows.length === 0) return /* @__PURE__ */ jsx(Fragment, { children: emptyState });
	const buckets = /* @__PURE__ */ new Map();
	for (const c of options.columns) buckets.set(c.key, []);
	for (const row of rows) {
		const k = options.groupBy(row);
		const arr = buckets.get(k) ?? [];
		arr.push(row);
		buckets.set(k, arr);
	}
	return /* @__PURE__ */ jsx(DndProvider, {
		selection,
		onMove,
		presentation: preview,
		children: /* @__PURE__ */ jsx("div", {
			role: "presentation",
			onKeyDown: roving.onKeyDown,
			onFocus: roving.onFocus,
			className: cn("flex gap-3 overflow-x-auto pb-2 transition-opacity", fetching && "opacity-70"),
			children: options.columns.map((col) => {
				const items = buckets.get(col.key) ?? [];
				return /* @__PURE__ */ jsxs(KanbanColumn, {
					columnKey: col.key,
					label: col.label,
					children: [/* @__PURE__ */ jsx("header", {
						className: "mb-2 flex items-center justify-between gap-2 px-1",
						children: /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ jsx("span", {
								className: cn("rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider", col.accent ?? "bg-muted text-muted-foreground"),
								children: col.label
							}), /* @__PURE__ */ jsx("span", {
								className: "font-mono text-[10px] tabular-nums text-muted-foreground",
								children: items.length
							})]
						})
					}), /* @__PURE__ */ jsx("div", {
						className: "flex flex-1 flex-col gap-2",
						children: items.length === 0 ? /* @__PURE__ */ jsx("div", {
							className: "rounded-md border border-dashed border-border bg-card/40 px-3 py-6 text-center text-[11px] text-muted-foreground",
							children: "Drop here"
						}) : items.map((row, i) => /* @__PURE__ */ jsx(KanbanCard, {
							row,
							rowIndex: i,
							rowId: getRowId(row),
							selected: isSelected(getRowId(row)),
							onSelectChange: (v) => toggleSelected(getRowId(row), v),
							accent: rowAccent?.(row),
							onRowClick,
							headlineCol,
							subheadCol,
							rightMenu: rightMenuActions?.(row) ?? [],
							contextActions: contextMenuActions?.(row) ?? [],
							columnKey: col.key,
							index: i,
							tabIndex: roving.itemProps(getRowId(row)).tabIndex
						}, getRowId(row)))
					})]
				}, col.key);
			})
		})
	});
}
/**
* One column: a kit container target, so a drop anywhere on it lands the
* card in this column. Highlighted through the kit's `data-dnd-over`
* state hook, so hovering re-renders nothing.
*/
function KanbanColumn({ columnKey, label, children }) {
	const { ref } = useDroppable({
		kind: "container",
		id: columnKey
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "group",
		"aria-label": label,
		"data-dnd-label": label,
		"data-kanban-column": columnKey,
		className: cn("flex w-72 shrink-0 flex-col rounded-lg border border-border bg-surface-1 p-2 transition-colors", "data-[dnd-over]:border-primary data-[dnd-over]:bg-primary/5"),
		children
	});
}
/**
* Custom memo: compare on rowId + row content + selected + accent only.
* Callback props change identity every parent render but their *effect*
* is stable (they call provider-level setters that don't change). Skipping
* function-ref equality avoids re-rendering 73 cards when one moves.
*/
const KanbanCard = /* @__PURE__ */ React.memo(KanbanCardImpl, (a, b) => a.rowId === b.rowId && a.row === b.row && a.selected === b.selected && a.accent === b.accent && a.headlineCol === b.headlineCol && a.subheadCol === b.subheadCol && a.columnKey === b.columnKey && a.index === b.index && a.tabIndex === b.tabIndex);
function KanbanCardImpl({ row, rowIndex, rowId, selected, onSelectChange, accent, onRowClick, headlineCol, subheadCol, rightMenu, contextActions, columnKey, index, tabIndex }) {
	const drag = useDraggable({
		id: rowId,
		container: columnKey,
		index,
		data: rowId
	});
	const ctx = useRowContextMenu({
		row,
		rowId,
		actions: contextActions,
		showCopyHelpers: true
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
		...ctx.triggerProps,
		ref: drag.ref,
		tabIndex,
		[ROVING_ATTR]: rowId,
		role: "group",
		"aria-keyshortcuts": onRowClick ? openRowKeys(drag) : void 0,
		onClick: (e) => {
			if (isChildPress(e)) return;
			onRowClick?.(row);
		},
		onKeyDown: (e) => {
			if (!onRowClick || e.target !== e.currentTarget || isChildPress(e) || !isOpenRowKey(e, drag)) return;
			e.preventDefault();
			onRowClick(row);
		},
		className: cn("group relative flex flex-col gap-1.5 rounded-md border border-border bg-card p-2.5 text-[12.5px] shadow-sm transition-colors hover:bg-surface-2", drag.isDragging && "scale-[0.98] opacity-30", "cursor-grab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected && "ring-2 ring-primary", onRowClick && "cursor-pointer", accent === "success" && "border-s-2 border-s-emerald-500", accent === "warn" && "border-s-2 border-s-amber-500", accent === "danger" && "border-s-2 border-s-rose-500"),
		children: /* @__PURE__ */ jsxs("div", {
			className: "flex items-start gap-2",
			children: [
				/* @__PURE__ */ jsx("div", {
					role: "presentation",
					onClick: (e) => e.stopPropagation(),
					className: "pt-0.5",
					children: /* @__PURE__ */ jsx(Checkbox, {
						checked: selected,
						onCheckedChange: (v) => onSelectChange(v),
						"aria-label": "Select card"
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [headlineCol ? /* @__PURE__ */ jsx("div", {
						className: "font-medium tracking-tight text-foreground",
						children: headlineCol.cell(row, rowIndex)
					}) : null, subheadCol ? /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						render: (props) => /* @__PURE__ */ jsx("div", { ...props }),
						className: "mt-0.5 block text-[11px] text-muted-foreground",
						children: subheadCol.cell(row, rowIndex)
					}) : null]
				}),
				rightMenu.length > 0 ? /* @__PURE__ */ jsx(RowActionsMenu, {
					actions: rightMenu,
					align: "end"
				}) : null
			]
		})
	}), ctx.menu] });
}
//#endregion
export { kanbanLayout };

"use client";
import { useDataGrid } from "../provider.js";
import { dispatchRowMove } from "../state/use-drag-reorder.js";
import { useDataGridFreeFlowDragReorder } from "../state/use-free-flow-drag-reorder.js";
import { DataGridReorderProvider, DataGridRowDragHandle } from "../ui/data-grid-row-drag-handle.js";
import { RowActionButtons } from "../actions/row-action-buttons.js";
import { RowActionsMenu } from "../actions/row-actions-menu.js";
import { useRowContextMenu } from "../actions/use-row-context-menu.js";
import { isOpenRowKey, openRowKeys } from "../keyboard/open-key.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
import { GripVertical } from "lucide-react";
import { Checkbox } from "@kitora/ui/checkbox";
//#region src/layouts/cards-layout.tsx
/**
* Cards layout — responsive grid. Same data + selection + row actions
* + context menu as the table; just rendered as cards.
*/
function cardsLayout(options = {}) {
	return {
		id: "cards",
		label: "Cards",
		render: (ctx) => /* @__PURE__ */ jsx(CardsRender, {
			ctx,
			options
		})
	};
}
function CardsRender({ ctx, options }) {
	const { rows, columns, loading, fetching, getRowId, density, emptyState, loadingState, isSelected, toggleSelected, selectedIds, onRowClick, leftActions, rightActions, rightMenuActions, contextMenuActions, rowAccent } = ctx;
	const { mutators, capabilities } = useDataGrid();
	const reorderAvailable = !!options.enableRowReorder && (capabilities.bulkMoveRows || capabilities.moveRow);
	const rowIds = React.useMemo(() => rows.map((r) => getRowId(r)), [rows, getRowId]);
	const dragHandle = options.dragHandle ?? "whole-card";
	const { dropMark, itemProps, handleProps, isDragSource, mode: activeMode } = useDataGridFreeFlowDragReorder({
		enabled: reorderAvailable,
		rowIds,
		selectedIds,
		orientation: "horizontal",
		mode: dragHandle === "whole-card" ? "whole-row" : "handle",
		onMove: (ids, beforeId) => dispatchRowMove(mutators, ids, beforeId)
	});
	const reorderCtx = React.useMemo(() => ({
		handleProps,
		isDragSource,
		mode: reorderAvailable ? activeMode : "off"
	}), [
		handleProps,
		isDragSource,
		reorderAvailable,
		activeMode
	]);
	if (loading) return /* @__PURE__ */ jsx(Fragment, { children: loadingState });
	if (rows.length === 0) return /* @__PURE__ */ jsx(Fragment, { children: emptyState });
	const headlineId = options.headlineColumnId ?? columns[0]?.id;
	const subheadId = options.subheadColumnId;
	const skip = new Set([headlineId, subheadId].filter(Boolean));
	const bodyCols = options.bodyColumnIds ? columns.filter((c) => options.bodyColumnIds.includes(c.id)) : columns.filter((c) => !skip.has(c.id));
	const headlineCol = columns.find((c) => c.id === headlineId);
	const subheadCol = subheadId ? columns.find((c) => c.id === subheadId) : void 0;
	const minWidth = options.minCardWidth ?? "16rem";
	const padCls = density === "compact" ? "p-3" : "p-4";
	return /* @__PURE__ */ jsx(DataGridReorderProvider, {
		value: reorderCtx,
		children: /* @__PURE__ */ jsx("div", {
			className: cn("grid gap-3 transition-opacity", fetching && "opacity-70"),
			style: { gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}, 1fr))` },
			children: rows.map((row, rowIndex) => {
				const rid = getRowId(row);
				const mark = dropMark && dropMark.rowId === rid ? dropMark.side : null;
				return /* @__PURE__ */ jsx(CardItem, {
					row,
					rowIndex,
					rowId: rid,
					headlineCol,
					subheadCol,
					bodyCols,
					padCls,
					selected: isSelected(rid),
					onSelectChange: (v) => toggleSelected(rid, v),
					accent: rowAccent?.(row),
					onRowClick,
					leftActions: leftActions?.(row),
					rightActions: rightActions?.(row),
					rightMenuActions: rightMenuActions?.(row),
					contextMenuActions: contextMenuActions?.(row),
					footer: options.footer?.(row),
					dragProps: reorderAvailable ? itemProps(rid) : void 0,
					wholeRowDrag: reorderAvailable && dragHandle === "whole-card",
					dropMark: mark,
					isDragSource: reorderAvailable ? isDragSource(rid) : false,
					renderHandle: reorderAvailable && dragHandle === "icon" ? () => /* @__PURE__ */ jsx(DataGridRowDragHandle, {
						rowId: rid,
						"aria-label": "Drag to reorder",
						className: "text-muted-foreground hover:text-foreground",
						children: /* @__PURE__ */ jsx(GripVertical, { className: "size-3.5" })
					}) : void 0
				}, rid);
			})
		})
	});
}
function CardItem({ row, rowIndex, rowId, headlineCol, subheadCol, bodyCols, padCls, selected, onSelectChange, accent, onRowClick, leftActions, rightActions, rightMenuActions, contextMenuActions, footer, dragProps, wholeRowDrag, dropMark, isDragSource, renderHandle }) {
	const ctx = useRowContextMenu({
		row,
		rowId,
		actions: contextMenuActions ?? [],
		showCopyHelpers: true
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
		...ctx.triggerProps,
		...dragProps,
		"data-row-id": rowId,
		role: "group",
		tabIndex: onRowClick ? 0 : void 0,
		"aria-keyshortcuts": onRowClick ? openRowKeys(dragProps) : void 0,
		onClick: (e) => {
			if (isChildPress(e)) return;
			onRowClick?.(row);
		},
		onKeyDown: (e) => {
			if (!onRowClick || e.target !== e.currentTarget || isChildPress(e) || !isOpenRowKey(e, dragProps)) return;
			e.preventDefault();
			onRowClick(row);
		},
		className: cn("group relative flex flex-col rounded-lg border border-border bg-card transition-colors hover:bg-surface-2", "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected && "ring-2 ring-primary", onRowClick && "cursor-pointer", accent === "success" && "border-s-2 border-s-emerald-500", accent === "warn" && "border-s-2 border-s-amber-500", accent === "danger" && "border-s-2 border-s-rose-500", dropMark === "before" && "shadow-[inset_3px_0_0_0_var(--color-primary)] rtl:shadow-[inset_-3px_0_0_0_var(--color-primary)]", dropMark === "after" && "shadow-[inset_-3px_0_0_0_var(--color-primary)] rtl:shadow-[inset_3px_0_0_0_var(--color-primary)]", isDragSource && "opacity-40", wholeRowDrag && "cursor-grab active:cursor-grabbing"),
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: cn("flex items-start gap-2", padCls),
				children: [
					renderHandle ? /* @__PURE__ */ jsx("div", {
						role: "presentation",
						className: "pt-1 opacity-60 transition-opacity hover:opacity-100",
						onClick: (e) => e.stopPropagation(),
						children: renderHandle()
					}) : null,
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
							className: "text-[14px] font-medium tracking-tight",
							children: headlineCol.cell(row, rowIndex)
						}) : null, subheadCol ? /* @__PURE__ */ jsx("div", {
							className: "mt-0.5 text-[12px] text-muted-foreground",
							children: subheadCol.cell(row, rowIndex)
						}) : null]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "flex items-center gap-0.5",
						children: rightMenuActions && rightMenuActions.length > 0 ? /* @__PURE__ */ jsx(RowActionsMenu, {
							actions: rightMenuActions,
							align: "end"
						}) : null
					})
				]
			}),
			bodyCols.length > 0 ? /* @__PURE__ */ jsx("dl", {
				className: cn("grid grid-cols-2 gap-x-4 gap-y-1.5 border-t border-border/60 text-[12px]", padCls),
				children: bodyCols.map((col) => /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col gap-0.5",
					children: [/* @__PURE__ */ jsx("dt", {
						className: "font-mono text-[10px] uppercase tracking-wider text-muted-foreground",
						children: col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id)
					}), /* @__PURE__ */ jsx("dd", {
						className: "text-foreground/85",
						children: col.cell(row, rowIndex)
					})]
				}, col.id))
			}) : null,
			leftActions?.length || rightActions?.length || footer ? /* @__PURE__ */ jsxs("div", {
				role: "presentation",
				className: cn("flex items-center justify-between gap-2 border-t border-border/60", padCls),
				onClick: (e) => e.stopPropagation(),
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1",
					children: [leftActions && leftActions.length > 0 ? /* @__PURE__ */ jsx(RowActionButtons, { actions: leftActions }) : null, footer]
				}), rightActions && rightActions.length > 0 ? /* @__PURE__ */ jsx(RowActionButtons, { actions: rightActions }) : null]
			}) : null
		]
	}), ctx.menu] });
}
//#endregion
export { cardsLayout };

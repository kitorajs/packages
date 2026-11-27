"use client";
import { useDataGrid } from "../../provider.js";
import { useDataGridSelectMode } from "../../keyboard/use-selection-mode.js";
import { useDataGridSelectionShortcuts } from "../../keyboard/use-selection-shortcuts.js";
import { MediaGridCard } from "./media-grid-card.js";
import { useMediaGridRubberBand } from "./use-rubber-band.js";
import { useMediaGridLongPress } from "./use-long-press.js";
import { useMediaGridKeyboardNav } from "./use-keyboard-nav.js";
import { useMediaGridDragReorder } from "./use-drag-reorder.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { A11Y_POLICY_ATTR } from "@kitora/dnd";
//#region src/layouts/media-grid/media-grid-layout.tsx
/**
* MediaGrid - Layout factory + render.
*
*   mediaGridLayout<MyRow>({ thumbUrl, title, … })
*
* Returns a `DataGridLayout` that plugs into the datagrid's `layouts`
* prop. Picks up rows + selection state from the layout context;
* paints cards via `<MediaGridCard>` (or `options.Card`).
*
* Top-level behaviors:
*   - Auto-enter select mode on first ✓ (Google Photos)
*   - Drag-rectangle (rubber-band) selection on desktop
*   - Long-press → enter mode on touch
*   - Keyboard nav (arrows / space / Enter / ⌘A / Esc)
*   - Shift-click for range select
*
* Toggle behavior is dispatched to `ctx.toggleSelected` — same call
* the rest of the datagrid uses for table-row selection, so bulk
* actions / saved views / URL sync continue to work.
*/
const DEFAULT_COLUMNS = {
	default: 2,
	sm: 3,
	md: 4,
	lg: 5,
	xl: 6
};
/**
* Creates the media grid (gallery) layout: responsive thumbnail cards with select mode, marquee and long-press selection, keyboard nav and drag reorder.
*/
function mediaGridLayout(options = {}) {
	return {
		id: "media-grid",
		label: "Gallery",
		render: (ctx) => /* @__PURE__ */ jsx(MediaGridRender, {
			ctx,
			options
		})
	};
}
function MediaGridRender({ ctx, options }) {
	const { rows, loading, emptyState, loadingState, getRowId, isSelected, toggleSelected, selectedIds, onRowClick } = ctx;
	const hostRef = React.useRef(null);
	const lastIndexRef = React.useRef(null);
	const rowIds = React.useMemo(() => rows.map(getRowId), [rows, getRowId]);
	const { mutators } = useDataGrid();
	const canReorder = options.enableDragReorder !== false && Boolean(mutators.bulkMoveRows || mutators.moveRow);
	const { dropMark, cardProps: dragCardProps } = useMediaGridDragReorder({
		enabled: canReorder,
		rowIds,
		selectedIds,
		onMove: async (ids, beforeRowId) => {
			if (mutators.bulkMoveRows) await mutators.bulkMoveRows(ids, beforeRowId);
			else if (mutators.moveRow) for (const id of ids) await mutators.moveRow(id, beforeRowId);
		}
	});
	const { selectMode, exit: exitMode } = useDataGridSelectMode(selectedIds.length);
	const handleToggle = React.useCallback((rowId, index, shift) => {
		if (shift && lastIndexRef.current != null) {
			const start = Math.min(lastIndexRef.current, index);
			const end = Math.max(lastIndexRef.current, index);
			for (let i = start; i <= end; i++) {
				const id = rowIds[i];
				if (id) toggleSelected(id, true);
			}
		} else toggleSelected(rowId);
		lastIndexRef.current = index;
	}, [rowIds, toggleSelected]);
	const marquee = useMediaGridRubberBand({
		enabled: options.enableRubberBand !== false,
		hostRef,
		onSelect: (ids, opts) => {
			if (!opts.additive) {
				for (const existing of selectedIds) if (!ids.includes(existing)) toggleSelected(existing, false);
			}
			for (const id of ids) toggleSelected(id, true);
		}
	});
	const longPress = useMediaGridLongPress({
		enabled: options.enableLongPress !== false,
		onLongPress: (rowId) => toggleSelected(rowId, true)
	});
	useMediaGridKeyboardNav({
		enabled: options.enableKeyboardNav !== false,
		hostRef,
		rowIds,
		onToggle: (id) => toggleSelected(id),
		onOpen: (id) => {
			const row = rows.find((r) => getRowId(r) === id);
			if (row) {
				options.onOpen?.(row);
				onRowClick?.(row);
			}
		}
	});
	useDataGridSelectionShortcuts({
		enabled: options.enableKeyboardNav !== false,
		hostRef,
		onSelectAll: () => {
			for (const id of rowIds) toggleSelected(id, true);
		},
		onClear: () => {
			for (const id of selectedIds) toggleSelected(id, false);
			exitMode();
		}
	});
	if (loading) return /* @__PURE__ */ jsx(Fragment, { children: loadingState });
	if (rows.length === 0) return /* @__PURE__ */ jsx(Fragment, { children: emptyState });
	const Card = options.Card ?? MediaGridCard;
	const cols = {
		...DEFAULT_COLUMNS,
		...options.columns
	};
	const gridCls = cn(`grid gap-3`, `grid-cols-${cols.default}`, cols.sm && `sm:grid-cols-${cols.sm}`, cols.md && `md:grid-cols-${cols.md}`, cols.lg && `lg:grid-cols-${cols.lg}`, cols.xl && `xl:grid-cols-${cols.xl}`);
	return /* @__PURE__ */ jsxs("div", {
		ref: hostRef,
		[A11Y_POLICY_ATTR]: "none",
		className: cn("relative select-none pb-12", gridCls),
		onPointerDown: longPress.onPointerDown,
		onPointerUp: longPress.onPointerUp,
		onPointerCancel: longPress.onPointerCancel,
		onPointerMove: longPress.onPointerMove,
		"data-media-grid-host": "",
		"data-select-mode": selectMode || void 0,
		children: [rows.map((row, index) => {
			const rowId = getRowId(row);
			const selected = isSelected(rowId);
			return /* @__PURE__ */ jsx(CardDragWrapper, {
				rowId,
				dropMark,
				dragProps: canReorder ? dragCardProps(rowId) : null,
				children: /* @__PURE__ */ jsx(Card, {
					row,
					rowId,
					selected,
					selectMode,
					options,
					ctx,
					onToggle: (event) => {
						if (longPress.shouldSuppressClick()) return;
						const shift = event && "shiftKey" in event ? event.shiftKey : false;
						handleToggle(rowId, index, shift);
					},
					onOpen: () => {
						options.onOpen?.(row);
						onRowClick?.(row);
					}
				})
			}, rowId);
		}), marquee ? /* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "pointer-events-none fixed z-50 rounded-sm border-2 border-primary bg-primary/10",
			style: {
				left: marquee.left,
				top: marquee.top,
				width: marquee.width,
				height: marquee.height
			}
		}) : null]
	});
}
/**
* Per-card wrapper that owns drag attributes + paints the drop
* indicator. Sits between the grid and the Card so any Card override
* inherits the drag UX automatically.
*/
function CardDragWrapper({ rowId, dropMark, dragProps, children }) {
	const showBefore = dropMark?.rowId === rowId && dropMark.side === "before";
	const showAfter = dropMark?.rowId === rowId && dropMark.side === "after";
	return /* @__PURE__ */ jsxs("div", {
		className: "relative",
		...dragProps ?? {},
		children: [
			showBefore ? /* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "pointer-events-none absolute -start-1.5 top-0 z-20 h-full w-0.5 rounded-full bg-primary"
			}) : null,
			showAfter ? /* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "pointer-events-none absolute -end-1.5 top-0 z-20 h-full w-0.5 rounded-full bg-primary"
			}) : null,
			children
		]
	});
}
//#endregion
export { mediaGridLayout };

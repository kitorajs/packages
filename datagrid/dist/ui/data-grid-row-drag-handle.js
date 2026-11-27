"use client";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/ui/data-grid-row-drag-handle.tsx
/**
* <DataGridRowDragHandle> — drop-in drag handle for any layout.
*
*   <DataGridRowDragHandle rowId={row.id}>
*     <GripVertical className="size-3.5" />
*   </DataGridRowDragHandle>
*
* Built on the DnD kit (`@kitora/dnd`): the grip carries the kit's handle
* marker, so once a row holds one, only its grips start a drag. The span
* is focusable (`role="button"`, `tabIndex=0`), so Space picks the row up,
* the arrows move it and Space drops it (Escape cancels); the kit announces
* each step. The grip must sit INSIDE the row element that spreads
* `itemProps(rowId)`.
*
* Reads the layout's published reorder context (set up by `cardsLayout`,
* `mediaGridLayout`, `<DataGridVirtual>`, etc. — anything that calls
* `useDataGridFreeFlowDragReorder({ mode: 'handle' })` and wraps its
* subtree in `<DataGridReorderProvider>`). When the context isn't
* present (layout doesn't support reorder, or `enableRowReorder` is
* off), the component renders its children pass-through with no
* handlers — so you can leave it in cell renderers permanently and
* have it be a no-op when reorder is disabled.
*
* Multiple handles per row are supported — render `<DataGridRowDragHandle
* rowId={r.id}>` as many times as you like; each instance becomes its
* own drag-origin point for the same row.
*
* `asChild` (Radix style) — when set, the component merges its props
* onto the SINGLE child element instead of wrapping it in a `<span>`.
* Lets you turn any existing button / icon / div into a handle without
* an extra DOM node:
*
*   <DataGridRowDragHandle rowId={r.id} asChild>
*     <Button size="sm" variant="ghost">≡ Move</Button>
*   </DataGridRowDragHandle>
*/
/** Accessible name of a grip when the caller gives none. */
const DATA_GRID_DRAG_HANDLE_LABEL = "Drag to reorder";
const DataGridReorderContext = /* @__PURE__ */ React.createContext(null);
/**
* Provider — wrapped by each layout that opts into reorder. Publishes
* `handleProps` + `isDragSource` so descendant cells can mount drag
* handles without prop drilling.
*/
function DataGridReorderProvider({ value, children }) {
	return /* @__PURE__ */ jsx(DataGridReorderContext.Provider, {
		value,
		children
	});
}
/**
* Read the reorder context. Returns `null` when no provider is
* mounted — gives callers a graceful "reorder isn't on" path.
*/
function useDataGridReorder() {
	return React.useContext(DataGridReorderContext);
}
/** A row's drag grip for handle-mode reorder; place it in a cell or action slot of a layout that provides reorder. */
const DataGridRowDragHandle = /* @__PURE__ */ React.forwardRef(function DataGridRowDragHandle({ rowId, asChild, children, className, ...rest }, ref) {
	const ctx = useDataGridReorder();
	const handleEnabled = ctx != null && ctx.mode === "handle";
	const dragProps = handleEnabled ? {
		...ctx.handleProps(rowId),
		role: "button",
		tabIndex: 0,
		"aria-label": rest["aria-label"] ?? "Drag to reorder"
	} : {};
	if (asChild && React.isValidElement(children)) {
		const child = children;
		const childProps = child.props ?? {};
		return React.cloneElement(child, {
			...rest,
			...dragProps,
			"data-drag-handle": "",
			ref,
			className: cn(handleEnabled && "cursor-grab touch-none select-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing", childProps.className, className)
		});
	}
	return /* @__PURE__ */ jsx("span", {
		ref,
		"data-drag-handle": "",
		...rest,
		...dragProps,
		className: cn(handleEnabled && "cursor-grab touch-none select-none rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing", className),
		children
	});
});
//#endregion
export { DATA_GRID_DRAG_HANDLE_LABEL, DataGridReorderProvider, DataGridRowDragHandle, useDataGridReorder };

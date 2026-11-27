"use client";
import { FieldArray as FieldArray$1 } from "../react/field-array.js";
import { dndKitDrag } from "./dnd-drag.js";
import { jsx } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { ArrowDown, ArrowUp, Copy, GripVertical, ListPlus, Plus, Trash2 } from "lucide-react";
import { buttonVariants } from "@kitora/ui/button";
//#region src/fields/field-array.tsx
/** Container class per layout (the element carrying `data-array`). */
const ARRAY_CONTAINER_CLASS = {
	stack: "flex flex-col gap-2",
	cards: "flex flex-col gap-2",
	table: /* @__PURE__ */ cn("overflow-x-auto rounded-md border bg-card", "[&_[role=cell]_input]:h-7 [&_[role=cell]_input]:text-[13px] [&_[role=cell]_button[data-slot=select-trigger]]:h-7", "[&_[role=table]]:table [&_[role=table]]:w-full [&_[role=table]]:min-w-[32rem] [&_[role=table]]:border-collapse [&_[role=table]]:text-[13px]", "[&_[role=row]]:table-row [&_[role=row]:has([role=cell])]:border-t [&_[role=row]:has([role=cell])]:transition-colors [&_[role=row]:has([role=cell]):hover]:bg-muted/40", "[&_[role=columnheader]]:table-cell [&_[role=columnheader]]:h-7 [&_[role=columnheader]]:bg-muted/50 [&_[role=columnheader]]:px-1.5 [&_[role=columnheader]:first-child]:ps-2 [&_[role=columnheader]]:text-start [&_[role=columnheader]]:align-middle [&_[role=columnheader]]:text-[12px] [&_[role=columnheader]]:font-medium [&_[role=columnheader]]:text-muted-foreground", "[&_[role=cell]]:table-cell [&_[role=cell]]:px-1.5 [&_[role=cell]]:py-1 [&_[role=cell]]:align-top [&_[role=cell]:first-child]:ps-2 [&_[role=cell]:last-child]:pe-2", "[&_[role=cell]:has(>[data-row-actions])]:w-px [&_[role=cell][data-reorder-cell]]:w-px [&_[role=cell][data-reorder-cell]]:pe-0", "[&_[role=cell]_output]:leading-7")
};
/** Row class per layout (each row element; `table` rows are styled from the container). */
const ARRAY_ROW_CLASS = {
	stack: /* @__PURE__ */ cn("flex items-end gap-2 *:min-w-0 *:flex-1", "[&>[data-row-actions]]:flex-none [&>[data-reorder-handle]]:flex-none"),
	cards: /* @__PURE__ */ cn("flex flex-wrap items-center gap-x-2 gap-y-2 rounded-lg border bg-card p-2.5 shadow-xs *:basis-full", "[&>[data-reorder-handle]]:order-first [&>[data-reorder-handle]]:basis-auto", "[&>[data-row-title]]:order-first [&>[data-row-title]]:flex-1 [&>[data-row-title]]:basis-auto [&>[data-row-title]]:text-[12px] [&>[data-row-title]]:font-medium [&>[data-row-title]]:text-muted-foreground", "[&>[data-row-actions]]:order-first [&>[data-row-actions]]:basis-auto [&>[data-row-actions]]:-my-1"),
	table: ""
};
/** Every row action / reorder button: a compact ghost icon button; `aria-disabled` ones dim and do not hover. */
const ROW_ACTION_BUTTON_CLASS = /* @__PURE__ */ cn(buttonVariants({
	variant: "ghost",
	size: "icon-sm"
}), "text-muted-foreground hover:text-foreground", "aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground");
/** The array-level error line (a failing cross-row rule or row-count bound), styled like a field error. */
const ARRAY_ERROR_CLASS = "-mt-1 text-xs text-destructive";
/** The catalog's default pointer drag for `reorder` arrays (one seam shared by every array; each array gets its own engine on attach). */
const POINTER_DRAG = dndKitDrag();
function StyledFieldArray({ layout = "stack", className, rowClassName, errorClassName, children, handle, drag, ...rest }) {
	const rowDefault = typeof children === "function" ? "" : ARRAY_ROW_CLASS[layout];
	return /* @__PURE__ */ jsx(FieldArray$1, {
		...rest,
		layout,
		handle: handle ?? /* @__PURE__ */ jsx(ReorderHandle, {}),
		drag: drag ?? POINTER_DRAG,
		errorClassName: cn(ARRAY_ERROR_CLASS, errorClassName),
		className: cn(ARRAY_CONTAINER_CLASS[layout], className),
		rowClassName: cn(rowDefault, rowClassName),
		children
	});
}
/** Icon-only default content per action; a caller's `text` entry wins per key. */
const ROW_ACTION_ICONS = {
	moveUp: /* @__PURE__ */ jsx(ArrowUp, {}),
	moveDown: /* @__PURE__ */ jsx(ArrowDown, {}),
	duplicate: /* @__PURE__ */ jsx(Copy, {}),
	insertBelow: /* @__PURE__ */ jsx(ListPlus, {}),
	remove: /* @__PURE__ */ jsx(Trash2, {})
};
/**
* Styled row actions: icon buttons (labels stay contextual for assistive tech and show as the
* pointer title). Marked as a RowActions slot so the array still records the actions in the model
* and gives them the table's "Actions" column.
*/
function StyledRowActions({ className, buttonClassName, text, ...rest }) {
	return /* @__PURE__ */ jsx(FieldArray$1.RowActions, {
		...rest,
		text: {
			...ROW_ACTION_ICONS,
			...text
		},
		className: cn("flex items-center gap-0.5", className),
		buttonClassName: cn(ROW_ACTION_BUTTON_CLASS, buttonClassName)
	});
}
const RowActions = /* @__PURE__ */ Object.assign(StyledRowActions, { rowActionsSlot: true });
/** Styled Add: an outline h-7 button with a "+" icon; `aria-disabled` at `max` dims it. */
function Add({ className, icon, ...rest }) {
	return /* @__PURE__ */ jsx(FieldArray$1.Add, {
		...rest,
		icon: icon ?? /* @__PURE__ */ jsx(Plus, {}),
		className: cn(buttonVariants({
			variant: "outline",
			size: "sm"
		}), "self-start aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-card", className)
	});
}
/** Styled empty state: a dashed, muted box (rendered only while the array has no rows). */
function Empty({ className, ...rest }) {
	return /* @__PURE__ */ jsx(FieldArray$1.Empty, {
		...rest,
		className: cn("rounded-md border border-dashed px-3 py-4 text-center text-[13px] text-muted-foreground", className)
	});
}
/** Styled reorder handle: a grip icon button; pressed (grabbed) shows the ring. */
function ReorderHandle({ className, children }) {
	return /* @__PURE__ */ jsx(FieldArray$1.ReorderHandle, {
		className: cn(ROW_ACTION_BUTTON_CLASS, "cursor-grab aria-pressed:bg-muted aria-pressed:text-foreground aria-pressed:ring-2 aria-pressed:ring-ring", className),
		children: children ?? /* @__PURE__ */ jsx(GripVertical, {})
	});
}
/**
* The styled repeater — import this (from `@kitora/form/fields`) for the catalog look; import
* react/'s `FieldArray` only for a fully custom design.
*/
const FieldArray = /* @__PURE__ */ Object.assign(StyledFieldArray, {
	RowActions,
	Add,
	Empty,
	ReorderHandle
});
//#endregion
export { ARRAY_CONTAINER_CLASS, ARRAY_ERROR_CLASS, ARRAY_ROW_CLASS, FieldArray, ROW_ACTION_BUTTON_CLASS };

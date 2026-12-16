"use client";
import { A11Y_POLICY_ATTR } from "../dom/env.js";
import { stackedPreview } from "../dom/stacked-preview.js";
import { useRovingFocus } from "../react/roving.js";
import { DndProvider, useBoardState, useDroppable, useSortable } from "../react/kit.js";
import { useSelection } from "../react/multi.js";
import { MoveMenu } from "./move-menu.js";
import { GAP_COLLISION } from "./sortable-list.js";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { isChildPress } from "@kitora/primitives/dom";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/kanban.tsx
/** Where a card dropped outside every column goes: home (`revert`) or nowhere (`remove`). */
const SPILL_POLICIES = ["revert", "remove"];
/** Share of a card's height that counts as "on it" when `onCombine` is set (the middle band, D44). */
const COMBINE_BAND = .5;
/** Operations a column allows: everything when the board can duplicate, moves only otherwise. */
const MOVE_ONLY = ["move"];
const COPY_ONLY = ["copy"];
const CARD_CLASS = "relative flex min-h-7 items-center rounded-md border bg-card px-2 py-1 text-[13px] shadow-xs select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[dnd-over=inside]:ring-2 data-[dnd-over=inside]:ring-primary data-[dnd-pressing]:ring-2 data-[dnd-pressing]:ring-primary/40";
/**
* The key a focused card answers like a click on a `selectable` board: Space
* and Enter already pick the card up for a drag (with or without Shift), so
* selecting needs a key of its own. Its modifiers mean what a click's do
* (Shift: range, Ctrl / Cmd: toggle); under the `clipboard` policy Ctrl / Cmd+X
* is the pick-up, which runs first and prevents the key, so it is left alone.
*/
const SELECT_KEY = "x";
/** The preview for a selectable board: the selected cards stacked with a count badge. */
/** Pure (D120): tree-shaken away when the board is not imported. */
const STACKED = /* @__PURE__ */ stackedPreview();
function Card({ item, column, index, accepts, board, template, roving }) {
	const { props } = board;
	const id = props.getId(item);
	const disabled = props.isDisabled?.(item) ?? false;
	const { ref, isDragging, position } = useSortable({
		id,
		container: column,
		index,
		data: id,
		type: props.getType?.(item),
		disabled,
		dropDisabled: template,
		parent: column,
		accepts,
		operations: template ? COPY_ONLY : board.operations,
		insideBand: props.onCombine && !template ? COMBINE_BAND : void 0
	});
	const selection = template ? null : board.selection;
	const selected = selection?.isSelected(id) ?? false;
	const select = (event) => selection?.select(id, {
		ctrl: event.ctrlKey,
		meta: event.metaKey,
		shift: event.shiftKey
	}, board.order(column));
	const onClick = selection ? (event) => isChildPress(event) ? void 0 : select(event) : void 0;
	const onKeyDown = selection ? (event) => {
		if (event.target !== event.currentTarget || event.defaultPrevented || event.altKey || event.key.toLowerCase() !== SELECT_KEY) return;
		event.preventDefault();
		select(event);
	} : void 0;
	const label = props.itemLabel?.(item) ?? id;
	const focus = roving.itemProps(id);
	return /* @__PURE__ */ jsxs("li", {
		ref,
		"data-item": id,
		"data-dnd-label": label,
		"data-selected": selected || void 0,
		...focus,
		"data-disabled": disabled || void 0,
		onClick,
		onKeyDown,
		className: cn(CARD_CLASS, disabled ? "cursor-not-allowed opacity-60" : "cursor-grab", template && "border-dashed", selected && "border-primary bg-[color-mix(in_oklab,var(--primary)_12%,var(--card))]", isDragging && selected && "opacity-50"),
		children: [
			props.renderCard(item, {
				column,
				index,
				isDragging,
				position,
				template,
				selected
			}),
			selected ? /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: ", selected"
			}) : null,
			disabled ? /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: ", locked"
			}) : null,
			props.keyboard === "menu" && !template && !disabled ? /* @__PURE__ */ jsx(MoveMenu, {
				id,
				label,
				tabIndex: focus.tabIndex
			}) : null
		]
	});
}
function Column({ column, items, board, template }) {
	const { ref, isOver } = useDroppable({
		id: column.id,
		kind: "container",
		accepts: column.accepts,
		disabled: template || column.disabled,
		operations: board.operations
	});
	const roving = useRovingFocus(items.map(board.props.getId));
	return /* @__PURE__ */ jsxs("section", {
		"aria-label": column.title,
		"data-column": column.id,
		className: "flex w-56 shrink-0 flex-col rounded-lg border bg-muted/40",
		children: [/* @__PURE__ */ jsxs("header", {
			className: "flex h-7 items-center justify-between gap-2 border-b px-2 text-[12px] font-medium",
			children: [/* @__PURE__ */ jsx(TruncatedText, { children: column.title }), /* @__PURE__ */ jsx("span", {
				className: "font-mono text-[11px] text-muted-foreground tabular-nums",
				children: items.length
			})]
		}), /* @__PURE__ */ jsxs("ul", {
			ref,
			"aria-label": `${column.title} cards`,
			onKeyDown: roving.onKeyDown,
			onFocus: roving.onFocus,
			"data-demo-column": column.id,
			className: cn("flex min-h-24 flex-1 flex-col gap-1 rounded-b-lg p-1 transition-colors", isOver && "bg-primary/5 ring-2 ring-primary/40 ring-inset", column.disabled && "bg-muted"),
			children: [items.map((item, index) => /* @__PURE__ */ jsx(Card, {
				item,
				column: column.id,
				index,
				accepts: column.accepts,
				board,
				template,
				roving
			}, board.props.getId(item))), items.length === 0 ? /* @__PURE__ */ jsx("li", {
				className: "flex h-7 items-center justify-center text-[12px] text-muted-foreground",
				children: column.disabled ? "Locked" : "Drop cards here"
			}) : null]
		})]
	});
}
/** The styled board; see the file header. */
function Kanban(props) {
	const { columns: cols, palette, providerProps, spill = "revert" } = props;
	const board = useBoardState({
		columns: props.items,
		defaultColumns: props.defaultItems,
		getId: props.getId,
		onColumnsChange: props.onItemsChange,
		duplicate: props.duplicate,
		sources: palette ? { [palette.id]: palette.items } : void 0
	});
	const selection = useSelection({ onSelectionChange: props.onSelectionChange });
	const context = {
		props,
		operations: props.duplicate ? void 0 : MOVE_ONLY,
		selection: props.selectable ? selection : null,
		order: (column) => (board.columns[column] ?? []).map(props.getId)
	};
	const onMove = (op, source) => {
		const target = op.to.target;
		if (op.to.position === "inside" && target !== null) {
			props.onCombine?.(op.ids[0] ?? source.id, target);
			return;
		}
		board.onMove(op);
	};
	const onDragEnd = (event) => {
		providerProps?.onDragEnd?.(event);
		if (event.reason === "outside" && spill === "remove" && event.source.container !== palette?.id) for (const id of event.source.ids) board.remove(id);
	};
	return /* @__PURE__ */ jsx(DndProvider, {
		collision: GAP_COLLISION,
		...providerProps,
		presentation: providerProps?.presentation ?? (props.selectable ? { renderPreview: STACKED } : {}),
		selection: props.selectable ? selection.batchFor : void 0,
		onMove,
		onDragEnd,
		children: /* @__PURE__ */ jsxs("div", {
			role: "group",
			"aria-label": props.label,
			[A11Y_POLICY_ATTR]: props.keyboard ?? "grab-arrow",
			"data-kanban": "",
			className: cn("flex items-start gap-2 overflow-x-auto pb-1", props.className),
			children: [palette ? /* @__PURE__ */ jsx(Column, {
				column: {
					id: palette.id,
					title: palette.title
				},
				items: palette.items,
				board: context,
				template: true
			}) : null, cols.map((column) => /* @__PURE__ */ jsx(Column, {
				column,
				items: board.columns[column.id] ?? [],
				board: context,
				template: false
			}, column.id))]
		})
	});
}
//#endregion
export { COMBINE_BAND, Kanban, SPILL_POLICIES };

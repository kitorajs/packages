"use client";
import { buildDataGridDragGhost } from "../keyboard/build-drag-ghost.js";
import * as React from "react";
import { HANDLE_ATTR, STACK_BADGE_ATTR, pointerNear, stackedPreview, useA11y, useDndSelector, useDomDnd, usePresentation } from "@kitora/dnd";
//#region src/state/use-row-reorder-dnd.ts
/**
* useRowReorderDnd — the one row-reorder engine every datagrid surface
* shares (table, virtual table, cards, media grid), built on the in-repo
* DnD kit (`@kitora/dnd`).
*
* Why one hook: the datagrid used to carry three hand-rolled drag paths
* (HTML5 `draggable` in the table and media grid, a pointer-event clone
* in cards / virtual). Each re-implemented hit-testing, the drop side, the
* selection batch and the ghost. The kit now owns all of that plus the
* gains none of them had: keyboard dragging (Space / arrows / Space on a
* focusable grip), screen-reader announcements through one live region,
* auto-scroll near the scroll container's edge, touch long-press and
* Escape-to-cancel for every surface.
*
* What stays the datagrid's:
*   • the dispatch contract `onMove(ids, beforeRowId)` (`null` = end of
*     the list), so adapters keep `moveRow` / `bulkMoveRows`;
*   • the no-op guard (`isRowReorderNoOp`): a drop that leaves the order
*     unchanged never reaches the adapter;
*   • the drop mark `{ rowId, side }`, painted by each layout in its own
*     style (the kit's own indicator is off: `indicator: 'none'`).
*
* The hook owns its kit instance (`useDomDnd`), so callers need no
* provider: spread `itemProps(rowId)` (it carries a callback `ref`) on
* each row and `handleProps(rowId)` on a grip in handle mode.
*
* Invariants:
*   • the row refs are cached per row id and only change when the row's
*     index, the instance, the axis or `enabled` change, so a re-render in
*     the middle of a drag never unregisters the dragged row;
*   • the selection batch is read at press time through the kit's
*     `selection` option: the dragged row moves the whole selection (in
*     view order) when it is part of it, else it moves alone;
*   • a mouse / pen press with Shift, Cmd or Ctrl held is a selection
*     gesture (rubber-band, range or toggle select), never a reorder: the
*     drag is vetoed at activation (`onBeforeDragStart`).
*/
/** The two sides a drop lands on, relative to the hovered row. */
const ROW_DROP_SIDES = ["before", "after"];
/** Layout axis: `vertical` rows split top / bottom, `horizontal` cards split left / right. */
const ROW_REORDER_ORIENTATIONS = ["horizontal", "vertical"];
/** Where a drag may start: anywhere on the row, or only on a grip. */
const ROW_REORDER_MODES = ["whole-row", "handle"];
/**
* What follows the pointer:
*   `pill`  — a small "N rows" chip (the old HTML5 drag image; right for
*             `<tr>` rows, which cannot be cloned outside their table);
*   `clone` — the row itself, stacked with a count badge for a batch
*             (`stackedPreview`).
*/
const ROW_REORDER_PREVIEWS = ["pill", "clone"];
/**
* Collision slack in px: the pointer keeps hitting the nearest row while it
* crosses the gap between two cards (the cards layout uses `gap-3` = 12px).
*/
const ROW_GAP_SLACK_PX = 16;
/** Where the pointer sits inside the pill, px; matches the old `setDragImage(ghost, 12, 16)`. */
const PILL_POINTER_OFFSET = {
	x: 12,
	y: 16
};
/** Default cap of a vertical row's clone, px: enough for the identity column without spanning the screen. */
const VERTICAL_CLONE_CAP_PX = 360;
/** Separates the batch ids inside the selector's primitive answer (ids never contain it). */
const ID_SEPARATOR = "\0";
/**
* Returns true iff moving `ids` to land in front of `beforeRowId` would
* leave the live order unchanged. Exposed for tests + power users who
* want to suppress their own redundant dispatches.
*/
function isRowReorderNoOp(ids, beforeRowId, rowIds) {
	const without = rowIds.filter((id) => !ids.includes(id));
	const targetIdx = beforeRowId == null ? without.length : without.indexOf(beforeRowId);
	if (targetIdx < 0) return false;
	return [
		...without.slice(0, targetIdx),
		...ids,
		...without.slice(targetIdx)
	].every((id, i) => id === rowIds[i]);
}
/**
* The datagrid's `beforeRowId` for a kit MoveOp: `before` lands in front of
* the target, `after` in front of the target's next row (null at the end),
* walking past rows that are themselves moving.
*/
function beforeRowIdFor(op, rowIds) {
	const { target, position } = op.to;
	if (target === null) return null;
	let before = position === "before" ? target : rowIds[rowIds.indexOf(target) + 1] ?? null;
	while (before !== null && op.ids.includes(before)) {
		const i = rowIds.indexOf(before);
		before = i >= 0 ? rowIds[i + 1] ?? null : null;
	}
	return before;
}
/** The batch a press on `id` drags: the selection in view order when `id` is in it, else `[id]`. */
function rowBatchFor(id, rowIds, selectedIds) {
	const selected = new Set(selectedIds);
	return selected.has(id) ? rowIds.filter((rid) => selected.has(rid)) : [id];
}
function isDropSide(value) {
	return value === "before" || value === "after";
}
/**
* The drag-start veto: a mouse or pen press holding Shift / Cmd / Ctrl belongs
* to range or rubber-band selection, never to a reorder. Reads the modifiers
* the kit captured at the press (`source.keys`), so the hook needs no document
* listener of its own. Touch and keyboard drags are never vetoed.
*/
function isReorderPress(source) {
	const pointer = source.kind === "mouse" || source.kind === "pen";
	const modified = source.keys.shift || source.keys.meta || source.keys.ctrl;
	return !(pointer && modified);
}
/** The shared row-reorder engine on the DnD kit; see the file header for the invariants. */
function useRowReorderDnd({ enabled, rowIds, selectedIds, orientation, onMove, mode = "whole-row", preview = "clone", noun = "row", cloneMaxWidth, canDrop }) {
	const container = React.useId();
	const latest = React.useRef({
		rowIds,
		selectedIds,
		onMove,
		canDrop
	});
	latest.current = {
		rowIds,
		selectedIds,
		onMove,
		canDrop
	};
	const dnd = useDomDnd({
		collision: pointerNear(ROW_GAP_SLACK_PX),
		onBeforeDragStart: isReorderPress,
		selection: (id) => {
			const { rowIds: ids, selectedIds: sel } = latest.current;
			return rowBatchFor(id, ids, sel);
		},
		onMove: (op) => {
			const { rowIds: ids, onMove: commit } = latest.current;
			const moving = [...op.ids];
			const before = beforeRowIdFor(op, ids);
			if (!isRowReorderNoOp(moving, before, ids)) commit(moving, before);
		}
	});
	const dndRef = React.useRef(dnd);
	dndRef.current = dnd;
	const cap = cloneMaxWidth === void 0 ? orientation === "vertical" ? VERTICAL_CLONE_CAP_PX : void 0 : cloneMaxWidth === "auto" ? VERTICAL_CLONE_CAP_PX : cloneMaxWidth;
	const renderPreview = React.useMemo(() => {
		if (preview === "pill") return (host, source) => {
			const pill = buildDataGridDragGhost(source.ids.length, { noun });
			const state = dndRef.current?.engine.getState();
			const rowBox = dndRef.current?.elementOf(source.id)?.getBoundingClientRect();
			const dx = state?.origin && rowBox ? state.origin.x - rowBox.left - PILL_POINTER_OFFSET.x : 0;
			const dy = state?.origin && rowBox ? state.origin.y - rowBox.top - PILL_POINTER_OFFSET.y : 0;
			pill.style.position = "relative";
			pill.style.top = "0";
			pill.style.left = "0";
			pill.style.display = "inline-block";
			pill.style.transform = `translate(${dx}px, ${dy}px)`;
			host.append(pill);
			return () => pill.remove();
		};
		const stack = stackedPreview();
		return (host, source) => {
			const cleanup = stack(host, source);
			if (cap !== void 0) {
				const cards = host.lastElementChild?.children ?? [];
				for (const card of Array.from(cards)) {
					if (!(card instanceof HTMLElement) || card.hasAttribute(STACK_BADGE_ATTR)) continue;
					if (card.getBoundingClientRect().width <= cap) continue;
					card.style.width = `${cap}px`;
					card.style.overflow = "hidden";
					card.style.maskImage = "linear-gradient(to right, black calc(100% - 32px), transparent)";
				}
			}
			return cleanup;
		};
	}, [
		preview,
		noun,
		cap
	]);
	usePresentation(dnd, {
		indicator: "none",
		dropAnimation: preview !== "pill",
		renderPreview
	});
	useA11y(dnd, {});
	const overKey = useDndSelector(dnd, (s) => {
		if (s.phase !== "dragging" || !s.over || s.over.kind !== "item" || !s.source) return "";
		if (s.source.ids.includes(s.over.id)) return "";
		return `${s.over.position}${ID_SEPARATOR}${s.over.id}`;
	});
	const dropMark = React.useMemo(() => {
		if (!overKey) return null;
		const at = overKey.indexOf(ID_SEPARATOR);
		const side = overKey.slice(0, at);
		return isDropSide(side) ? {
			rowId: overKey.slice(at + 1),
			side
		} : null;
	}, [overKey]);
	const draggingKey = useDndSelector(dnd, (s) => (s.phase === "dragging" || s.phase === "dropping") && s.source ? s.source.ids.join(ID_SEPARATOR) : "");
	const dragging = React.useMemo(() => new Set(draggingKey ? draggingKey.split(ID_SEPARATOR) : []), [draggingKey]);
	const isDragSource = React.useCallback((rowId) => dragging.has(rowId), [dragging]);
	const indexOf = React.useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		rowIds.forEach((id, i) => map.set(id, i));
		return map;
	}, [rowIds]);
	const axis = orientation === "vertical" ? "y" : "x";
	const refs = React.useRef(/* @__PURE__ */ new Map());
	React.useEffect(() => {
		for (const id of refs.current.keys()) if (!indexOf.has(id)) refs.current.delete(id);
	}, [indexOf]);
	return {
		itemProps: React.useCallback((rowId) => {
			if (!enabled) return {};
			const index = indexOf.get(rowId) ?? -1;
			const hit = refs.current.get(rowId);
			if (hit && hit.index === index && hit.dnd === dnd && hit.axis === axis && hit.enabled === enabled) return { ref: hit.ref };
			const ref = (el) => {
				if (!el || !dnd) return void 0;
				const offDrag = dnd.draggable(el, {
					id: rowId,
					container,
					index,
					data: rowId
				});
				const offDrop = dnd.droppable(el, {
					kind: "item",
					id: rowId,
					container,
					axis,
					accept: (source) => latest.current.canDrop?.(source.id, rowId) ?? true
				});
				return () => {
					offDrag();
					offDrop();
				};
			};
			refs.current.set(rowId, {
				index,
				dnd,
				axis,
				enabled,
				ref
			});
			return { ref };
		}, [
			enabled,
			indexOf,
			dnd,
			axis,
			container
		]),
		handleProps: React.useCallback((_rowId) => enabled && mode === "handle" ? { [HANDLE_ATTR]: "" } : {}, [enabled, mode]),
		isDragSource,
		dropMark,
		mode,
		dnd
	};
}
//#endregion
export { ROW_DROP_SIDES, ROW_REORDER_MODES, ROW_REORDER_ORIENTATIONS, ROW_REORDER_PREVIEWS, beforeRowIdFor, isReorderPress, isRowReorderNoOp, rowBatchFor, useRowReorderDnd };

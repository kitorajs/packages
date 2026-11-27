import { flushSync } from "react-dom";
import { GAP_COLLISION, HANDLE_ATTR, applyMove, attachPresentation, createDomDnd, pointerSensor } from "@kitora/dnd";
//#region src/fields/dnd-drag.ts
/** Marker the headless handle carries, valued with its row id (react/reorder.tsx). */
const REORDER_HANDLE_ATTR = "data-reorder-handle";
/** Id of the template row a FieldArray renders for "add"; it is never a sortable row. */
const PHANTOM_ROW_ID = "phantom";
/** The array's own rows in DOM order (not a nested array's, not the phantom row). */
function rowsOf(container) {
	return Array.from(container.querySelectorAll("[data-row-id]")).filter((r) => r.closest("[data-array]") === container && r.getAttribute("data-row-id") !== PHANTOM_ROW_ID);
}
/**
* The index the dragged row ends at once `op` is applied to `ids` (the rows in order); -1 when the
* op names no row of the list. Exported for tests; pure.
*/
function targetIndex(ids, op) {
	const moved = op.ids[0];
	if (moved === void 0 || !ids.includes(moved)) return -1;
	return applyMove(ids, op, (id) => id).indexOf(moved);
}
/** Separator between a row's field values in the drag preview. */
const PREVIEW_SEPARATOR = " · ";
/** The drag preview's look: a compact lifted card (the user's 13px density), primary edge like a selected row. */
const PREVIEW_CLASS = "flex h-full min-h-8 w-full items-center gap-2 overflow-hidden rounded-md border border-s-2 border-s-primary bg-card px-2 text-[13px] text-foreground shadow-lg ring-1 ring-primary/30";
/**
* The preview the pointer carries: the row's field values on one line. A clone of the row itself
* cannot stand in, because a table row's cells lose their columns outside the table and a cloned
* input shows no typed value.
*/
function renderRowPreview(box, row) {
	const card = document.createElement("div");
	card.className = PREVIEW_CLASS;
	if (row) card.style.width = `${row.offsetWidth}px`;
	const values = row ? Array.from(row.querySelectorAll("input:not([type=hidden]), textarea")).map((f) => f.value.trim()).filter(Boolean) : [];
	const grip = document.createElement("span");
	grip.setAttribute("aria-hidden", "true");
	grip.className = "text-muted-foreground";
	grip.textContent = "⠿";
	const text = document.createElement("span");
	text.className = "truncate";
	text.textContent = values.join(PREVIEW_SEPARATOR);
	card.append(grip, text);
	box.append(card);
}
/** A {@link DragSeam} on the DnD kit: pass as `<FieldArray reorder drag={dndKitDrag()}>` (the catalog default). */
function dndKitDrag() {
	return {
		handleProps: () => ({ style: {
			touchAction: "none",
			cursor: "grab"
		} }),
		attach(container, moveRow) {
			const list = container.getAttribute("data-array") ?? "array";
			const registered = /* @__PURE__ */ new Map();
			const dnd = createDomDnd({
				sensors: [pointerSensor()],
				collision: GAP_COLLISION,
				onMove(op) {
					const to = targetIndex(rowsOf(container).map((r) => r.getAttribute("data-row-id") ?? ""), op);
					const id = op.ids[0];
					if (id !== void 0 && to >= 0) flushSync(() => moveRow(id, to));
				}
			});
			const presentation = attachPresentation(dnd, { renderPreview: (box, source) => renderRowPreview(box, rowsOf(container).find((r) => r.getAttribute("data-row-id") === source.id)) });
			return {
				sync() {
					const seen = /* @__PURE__ */ new Set();
					rowsOf(container).forEach((el, index) => {
						const id = el.getAttribute("data-row-id");
						if (id === null) return;
						seen.add(id);
						for (const h of el.querySelectorAll(`[${REORDER_HANDLE_ATTR}]`)) if (h.getAttribute(REORDER_HANDLE_ATTR) === id) h.setAttribute(HANDLE_ATTR, "");
						const current = registered.get(id);
						if (current && current.el === el && current.index === index) return;
						current?.undo();
						const undoDrag = dnd.draggable(el, {
							id,
							container: list,
							index,
							data: id
						});
						const undoDrop = dnd.droppable(el, {
							id,
							container: list,
							kind: "item"
						});
						registered.set(id, {
							el,
							index,
							undo: () => {
								undoDrag();
								undoDrop();
							}
						});
					});
					for (const [id, row] of registered) {
						if (seen.has(id)) continue;
						row.undo();
						registered.delete(id);
					}
				},
				detach() {
					for (const row of registered.values()) row.undo();
					registered.clear();
					presentation.destroy();
					dnd.destroy();
				}
			};
		}
	};
}
//#endregion
export { dndKitDrag, targetIndex };

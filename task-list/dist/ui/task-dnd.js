import { GAP_COLLISION, createDndKit, stackedPreview } from "@kitora/dnd";
//#region src/ui/task-dnd.ts
/** The task engine's hook family; see the file header. */
const taskDnd = createDndKit();
/** The lists engine's hook family (a `<TaskListBoard>` section is one item). */
const listDnd = createDndKit();
/** The container id every list section registers under in the lists engine. */
const LISTS_CONTAINER = "task-lists";
/** Accessible name prefix of a task row's grip (the drag handle). */
const TASK_GRIP_LABEL = "Drag task";
/**
* The preview of a multi-select drag: the selected rows stacked with a count
* badge; a single-row drag is the plain clone.
*/
const TASK_STACKED_PREVIEW = stackedPreview();
/**
* Presentation of the task engine: a drop line, not sibling shifts, because a
* list interleaves draggable rows with expanded subtask rows (and virtualized
* rows are absolutely positioned) that a gap animation would overlap.
*/
const TASK_PRESENTATION = {
	indicator: "line",
	renderPreview: TASK_STACKED_PREVIEW
};
/** The collision both engines use: pointer-within plus near items, so crossing the gap between rows never drops to "over nothing". */
const TASK_COLLISION = GAP_COLLISION;
/**
* The id a drop lands before, in the target list's current order: the target
* itself for `before`, the next row not being moved for `after`, null for the
* end of the list (a drop on the list body or after its last row).
*/
function beforeIdFor(op, targetOrder, moving) {
	const target = op.to.target;
	if (target === null || target === op.to.container) return null;
	if (op.to.position === "before") return target;
	const at = targetOrder.indexOf(target);
	if (at < 0) return null;
	for (let i = at + 1; i < targetOrder.length; i += 1) {
		const id = targetOrder[i];
		if (id !== void 0 && !moving.has(id)) return id;
	}
	return null;
}
//#endregion
export { LISTS_CONTAINER, TASK_COLLISION, TASK_GRIP_LABEL, TASK_PRESENTATION, TASK_STACKED_PREVIEW, beforeIdFor, listDnd, taskDnd };

//#region src/internal/move-group.ts
/** Moves group `source` beside (or, for `center`, into) group `target`: the dock's `move-group`. False when nothing moved. */
function moveGroup(dock, source, target, direction) {
	if (!dock || source === target) return false;
	return dock.dispatch({
		type: "move-group",
		group: source,
		to: direction === "center" ? {
			type: "group",
			group: target
		} : {
			type: "split",
			node: target,
			side: direction
		}
	});
}
//#endregion
export { moveGroup };

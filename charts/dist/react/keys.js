import { gridIndex, gridMove, listIndex, listMove } from "@kitora/keyboard/roving";
//#region src/react/keys.ts
/** The index a key moves to in a 1D run of `count` items (either arrow axis walks it); `current` -1 = nothing active. `null` for keys it ignores or no move. */
function listStep(event, current, count) {
	const move = listMove(event, { orientation: "both" });
	return move === null ? null : listIndex(move, current, { count });
}
/** The index a key moves to in a grid of `count` cells, `columns` per row (reading order). `null` for keys it ignores or no move. */
function gridStep(event, current, count, columns) {
	const move = gridMove(event);
	return move === null ? null : gridIndex(move, current, {
		count,
		columns
	});
}
//#endregion
export { gridStep, listStep };

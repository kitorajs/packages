import { listIndex, listMove } from "./nav.js";
//#region src/core/roving/tab-stop.ts
/** The moves a group answers to; page keys and typeahead are not part of a radio group or a toolbar. */
const GROUP_MOVES = /* @__PURE__ */ new Set([
	"next",
	"prev",
	"first",
	"last"
]);
/** True when `event` is a key this group navigates with, whether or not there is anywhere to go. */
function isGroupMoveKey(event, options) {
	const move = listMove(event, {
		orientation: options.orientation,
		dir: options.dir,
		homeEnd: options.homeEnd ?? true
	});
	return move !== null && GROUP_MOVES.has(move);
}
/**
* The index focus moves to when `event` is pressed on item `current`, or `null` when the key is not a
* navigation key for this group, the group has no other enabled item, or the edge is reached without `loop`.
* `current` may be -1 (focus is in the group but on no item): the next key then lands on the first enabled
* item and the previous key on the last.
*/
function groupMoveTarget(event, current, options) {
	const move = listMove(event, {
		orientation: options.orientation,
		dir: options.dir,
		homeEnd: options.homeEnd ?? true
	});
	if (move === null || !GROUP_MOVES.has(move)) return null;
	const target = listIndex(move, current, {
		count: options.count,
		isDisabled: options.isDisabled,
		loop: options.loop ?? true
	});
	return target === current ? null : target;
}
/**
* The one item that is a tab stop (`tabindex="0"`, the rest `-1`): the first of `preferred` that is a valid
* enabled index (the item that holds focus, the checked radio, the item last focused), else the first enabled
* item, else `null` (every item disabled: nothing to tab to).
*/
function groupTabStop(count, isDisabled, preferred = []) {
	for (const index of preferred) if (index !== null && index !== void 0 && index >= 0 && index < count && !isDisabled(index)) return index;
	for (let i = 0; i < count; i++) if (!isDisabled(i)) return i;
	return null;
}
//#endregion
export { groupMoveTarget, groupTabStop, isGroupMoveKey };

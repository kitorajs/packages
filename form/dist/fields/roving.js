import { listIndex, listMove } from "@kitora/keyboard/roving";
//#region src/fields/roving.ts
/**
* The moves of the WAI-ARIA radio-group / listbox patterns: all four arrows
* and Home / End. PageUp / PageDown stay with the field (none of these
* controls pages), as before the move to the keyboard kit.
*/
const CHOICE_MOVES = /* @__PURE__ */ new Set([
	"next",
	"prev",
	"first",
	"last"
]);
/**
* Index to move to from `current` for a navigation key over `count` items,
* skipping `disabled` ones and wrapping (radio-group behaviour); `null` when the
* key is not a navigation key or nothing is enabled. The key table and the
* wrap / skip maths are `@kitora/keyboard/roving`'s (`listMove` with
* `orientation: "both"`, `listIndex` with `loop`), shared with every other
* list in the repo.
*/
function rovingIndex(key, current, count, disabled = () => false) {
	if (count === 0) return null;
	const move = listMove({ key }, { orientation: "both" });
	if (move === null || !CHOICE_MOVES.has(move)) return null;
	return listIndex(move, current, {
		count,
		isDisabled: disabled,
		loop: true
	});
}
//#endregion
export { rovingIndex };

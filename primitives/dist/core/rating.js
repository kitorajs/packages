//#region src/core/rating.ts
/** The smallest change of value: 0.5 with `allowHalf`, else 1. */
function ratingStep(allowHalf) {
	return allowHalf ? .5 : 1;
}
/**
* `value` kept inside `[0, max]` and snapped to the step (a 3.7 from outside becomes 3.5 with halves, 4 without),
* so a controlled value that is not a step never draws an item partly or checks two radios. A non-finite value is 0.
*/
function clampRating(value, options) {
	if (!Number.isFinite(value)) return 0;
	const step = ratingStep(options.allowHalf);
	const snapped = Math.round(value / step) * step;
	return Math.min(Math.max(snapped, 0), Math.max(0, Math.floor(options.max)));
}
/**
* The 1-based item that is the checked radio for `value`: the item the value ends in (`ceil`, so 2.5 checks item 3),
* or 0 when nothing is rated. Exactly one item is checked at a time, as the radio group pattern requires.
*/
function ratingCheckedIndex(value) {
	return value > 0 ? Math.ceil(value) : 0;
}
/** How full item `index` (1-based) is drawn while `value` is shown (the chosen value, or the one the pointer previews). */
function ratingItemFill(index, value) {
	if (value >= index) return "full";
	if (value >= index - .5) return "half";
	return "empty";
}
/**
* The value a pointer over item `index` means. `fraction` is how far along the item the pointer is from its
* physical left edge (0 to 1); in right-to-left text the item's start is its right edge, so the fraction is mirrored.
* Without `allowHalf` the whole item is the item's value; with it, the start half is `index - 0.5`.
*/
function ratingFromPointer(index, fraction, options, direction) {
	if (!options.allowHalf) return clampRating(index, options);
	return clampRating((direction === "rtl" ? 1 - fraction : fraction) <= .5 ? index - .5 : index, options);
}
/**
* The value after `key`, or `null` when the key means nothing to a rating (the caller then leaves the event alone).
* - ArrowRight / ArrowUp raise by one step, ArrowLeft / ArrowDown lower it; in right-to-left text the left and right
*   arrows swap (the scale runs from the right), up and down never do.
* - Home goes to the lowest rating (one step), End to `max`.
* The value stops at the ends instead of wrapping as an APG radio group does: a rating is an ordered scale, and
* wrapping from 5 stars to half a star on one more ArrowRight would throw the rating away (Ark's RatingGroup and
* MUI's Rating stop too). Lowering never goes below one step from the keyboard: 0 means "not rated", which the
* keyboard cannot choose on a radio group (no radio stands for it); `clearable` on the react part handles clearing.
*/
function ratingKeyValue(key, value, options, direction) {
	const step = ratingStep(options.allowHalf);
	const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
	const backward = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
	const lowest = Math.min(step, options.max);
	switch (key) {
		case forward:
		case "ArrowUp": return clampRating(Math.max(value + step, lowest), options);
		case backward:
		case "ArrowDown": return clampRating(Math.max(value - step, lowest), options);
		case "Home": return clampRating(lowest, options);
		case "End": return clampRating(options.max, options);
		default: return null;
	}
}
/** The values the items stand for, 1 to `max` (an empty list for a `max` under 1). */
function ratingItems(max) {
	const count = Math.max(0, Math.floor(max));
	return Array.from({ length: count }, (_, i) => i + 1);
}
//#endregion
export { clampRating, ratingCheckedIndex, ratingFromPointer, ratingItemFill, ratingItems, ratingKeyValue, ratingStep };

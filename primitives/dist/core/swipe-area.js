import { clamp } from "./math.js";
//#region src/core/swipe-area.ts
/** The drag must reach this share of the popup's size for a slow release to open it. */
const SWIPE_OPEN_RATIO = .5;
/** The drawer starts to open once the drag moved this far (px) toward its edge. */
const SWIPE_OPEN_START_DISTANCE = 1;
/** A release at or above this speed (px per ms) toward the open direction opens, however short the drag. */
const SWIPE_OPEN_VELOCITY = .1;
/** The distance to pass when the popup's size is unknown (it is not mounted yet). */
const SWIPE_OPEN_FALLBACK_THRESHOLD = 40;
/** The opposite direction: the drawer dismisses toward `down`, so its swipe area opens it toward `up`. */
function oppositeSwipeDirection(direction) {
	switch (direction) {
		case "up": return "down";
		case "down": return "up";
		case "left": return "right";
		default: return "left";
	}
}
/** The drag distance that opens a drawer `popupSize` px long along the swipe axis (`null`: not known). */
function swipeOpenThreshold(popupSize) {
	return popupSize === null ? 40 : popupSize * SWIPE_OPEN_RATIO;
}
/** Does a release open the drawer? `displacement` is the drag toward the opening direction, `velocity` the release speed toward it (px per ms). */
function shouldOpenOnRelease(input) {
	if (input.direction !== input.openDirection) return false;
	return input.displacement >= input.threshold || input.velocity >= .1;
}
/**
* The popup's position for a drag of `displacement` px toward the opening direction. The popup starts `closedOffset` px away from
* its place (its own size, or less when an enter transform leaves it partway) and comes in with the finger; beyond its place the drag
* is damped. `dismissDirection` is the edge it comes from (the drawer's own `swipeDirection`).
*/
function swipeOpenPosition(input) {
	const { closedOffset, dismissDirection } = input;
	const dragged = Math.max(0, input.displacement);
	const movement = (closedOffset - (dragged > closedOffset ? closedOffset + Math.sqrt(dragged - closedOffset) : dragged)) * (dismissDirection === "left" || dismissDirection === "up" ? -1 : 1);
	const horizontal = dismissDirection === "left" || dismissDirection === "right";
	const openProgress = closedOffset > 0 ? clamp(dragged / closedOffset, 0, 1) : 0;
	return {
		movementX: horizontal ? movement : 0,
		movementY: horizontal ? 0 : movement,
		openProgress,
		backdropProgress: clamp(1 - openProgress, 0, 1)
	};
}
//#endregion
export { SWIPE_OPEN_FALLBACK_THRESHOLD, SWIPE_OPEN_RATIO, SWIPE_OPEN_START_DISTANCE, SWIPE_OPEN_VELOCITY, oppositeSwipeDirection, shouldOpenOnRelease, swipeOpenPosition, swipeOpenThreshold };

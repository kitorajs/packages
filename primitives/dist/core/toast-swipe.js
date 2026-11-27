//#region src/core/toast-swipe.ts
/** Fraction of the toast's width a slow drag must cover to dismiss. */
const TOAST_SWIPE_DISTANCE_RATIO = .4;
/** A flick faster than this (px per ms) dismisses even when short. */
const TOAST_SWIPE_VELOCITY = .5;
/** A flick must still travel this far, so a tap with jitter never dismisses. */
const TOAST_SWIPE_MIN_PX = 24;
/** What a lateral swipe on a toast ends in: `dismiss` or `cancel`. */
const TOAST_SWIPE_OUTCOMES = ["dismiss", "cancel"];
/** Whether a finished swipe dismisses the toast: a mostly vertical drag cancels; otherwise distance or speed decides. */
function toastSwipeOutcome({ dx, dy, elapsedMs, width }) {
	const distance = Math.abs(dx);
	if (Math.abs(dy) > distance) return "cancel";
	return toastSwipeOutcomeBySpeed({
		dx,
		speed: elapsedMs > 0 ? distance / elapsedMs : 0,
		width
	});
}
/**
* The same rule when the gesture reports its own average speed (px per ms) instead of a duration, as the shared swipe gesture's release does
* (`SwipeReleaseInfo.velocityX`), and has already kept a mostly vertical drag from counting.
*/
function toastSwipeOutcomeBySpeed({ dx, speed, width }) {
	const distance = Math.abs(dx);
	if (distance < 24) return "cancel";
	if (width > 0 && distance >= width * .4) return "dismiss";
	return Math.abs(speed) >= .5 ? "dismiss" : "cancel";
}
/** Opacity while dragging: fades out as the toast nears the dismiss distance. */
function toastSwipeOpacity(dx, width) {
	if (width <= 0) return 1;
	return Math.max(.2, 1 - Math.abs(dx) / (width * TOAST_SWIPE_DISTANCE_RATIO * 1.5));
}
//#endregion
export { TOAST_SWIPE_DISTANCE_RATIO, TOAST_SWIPE_MIN_PX, TOAST_SWIPE_OUTCOMES, TOAST_SWIPE_VELOCITY, toastSwipeOpacity, toastSwipeOutcome, toastSwipeOutcomeBySpeed };

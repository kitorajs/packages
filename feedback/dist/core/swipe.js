import { TOAST_SWIPE_DISTANCE_RATIO, TOAST_SWIPE_MIN_PX, TOAST_SWIPE_OUTCOMES, TOAST_SWIPE_VELOCITY, toastSwipeOpacity, toastSwipeOutcome, toastSwipeOutcomeBySpeed } from "@kitora/primitives/core";
//#region src/core/swipe.ts
/** Fraction of the toast's width a slow drag must cover to dismiss. */
const SWIPE_DISTANCE_RATIO = TOAST_SWIPE_DISTANCE_RATIO;
/** A flick faster than this (px per ms) dismisses even when short. */
const SWIPE_VELOCITY = TOAST_SWIPE_VELOCITY;
/** A flick must still travel this far, so a tap with jitter never dismisses. */
const SWIPE_MIN_PX = TOAST_SWIPE_MIN_PX;
/** What a swipe on release can lead to: the toast is dismissed or snaps back. */
const SWIPE_OUTCOMES = TOAST_SWIPE_OUTCOMES;
/** Whether a released swipe dismisses the toast: a drag past {@link SWIPE_DISTANCE_RATIO} of its width, or a quick flick of at least {@link SWIPE_MIN_PX}. */
const swipeOutcome = toastSwipeOutcome;
/** Opacity while dragging: fades out as the toast nears the dismiss distance. */
const swipeOpacity = toastSwipeOpacity;
/** The same rule for a gesture that reports its own average speed (px per ms), as the primitives' shared swipe does. */
const swipeOutcomeBySpeed = toastSwipeOutcomeBySpeed;
/** The directions a kit toast can be swiped away in: the two lateral ones and the two vertical edges. */
const TOAST_SWIPE_DIRECTIONS = [
	"left",
	"right",
	"up",
	"down"
];
/** Today's gesture: a sideways swipe in either direction. */
const LATERAL_SWIPE_DIRECTIONS = ["left", "right"];
/** The screen edge a stack at `position` sits on, as the direction that swipes a toast off it. */
function edgeSwipeDirection(position) {
	return position.startsWith("bottom") ? "down" : "up";
}
/** The directions a toast at `position` takes for `option`; `coarse` is whether the primary pointer is coarse (a touch screen). Pure, so it is tested without a device. */
function resolveSwipeDirections(option, position, coarse) {
	if (option !== "auto") return option;
	return coarse ? [...LATERAL_SWIPE_DIRECTIONS, edgeSwipeDirection(position)] : LATERAL_SWIPE_DIRECTIONS;
}
//#endregion
export { LATERAL_SWIPE_DIRECTIONS, SWIPE_DISTANCE_RATIO, SWIPE_MIN_PX, SWIPE_OUTCOMES, SWIPE_VELOCITY, TOAST_SWIPE_DIRECTIONS, edgeSwipeDirection, resolveSwipeDirections, swipeOpacity, swipeOutcome, swipeOutcomeBySpeed };

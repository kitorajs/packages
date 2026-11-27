import { clamp } from "./math.js";
//#region src/core/scroll-area.ts
/** The shortest a thumb gets, in px, however long the content. */
const MIN_THUMB_SIZE = 16;
/** How long after the last scroll movement the area still counts as scrolling, in ms. */
const SCROLL_TIMEOUT = 500;
/** How far past the start edge a scroll may go: content size less viewport size, never negative. */
function maxScrollOffset(contentSize, viewportSize) {
	return Math.max(0, contentSize - viewportSize);
}
/** Distance in px within which an offset counts as "at" an edge (sub-pixel scroll positions). */
const SCROLL_EDGE_TOLERANCE = 1;
/** `value` clamped to `[0, max]` and snapped to 0 or `max` when within {@link SCROLL_EDGE_TOLERANCE} of it. */
function normalizeScrollOffset(value, max) {
	if (max <= 0) return 0;
	const clamped = clamp(value, 0, max);
	const nearStart = clamped <= 1;
	const nearEnd = max - clamped <= 1;
	if (nearStart && nearEnd) return clamped <= max - clamped ? 0 : max;
	if (nearStart) return 0;
	if (nearEnd) return max;
	return clamped;
}
/** True when content fits the viewport, so this axis needs no scrollbar. */
function isAxisHidden(viewport, content) {
	return viewport >= content;
}
/** The thumb's length in px: the viewport/content ratio of the room the track gives it, never under {@link MIN_THUMB_SIZE}. */
function thumbLength({ viewport, content, track, trackPadding, thumbMargin, cornerOffset }, hidden) {
	const available = (hidden ? 0 : viewport) - trackPadding - thumbMargin;
	const room = track === void 0 ? available : Math.min(track - cornerOffset, available);
	return Math.max(16, room * (viewport / content));
}
/** How far the thumb can travel along its track, px. */
function maxThumbTravel(track, thumb, trackPadding, thumbMargin) {
	return track - thumb - trackPadding - thumbMargin;
}
/** The thumb's translation in px for a scroll `offset`: proportional to progress through the scroll range, kept inside its track (Safari rubber-bands `scrollTop` past the ends). Negative under RTL horizontal. */
function thumbTranslation(offset, scrollRange, maxTravel, rtl) {
	const travel = (scrollRange === 0 ? 0 : offset / scrollRange) * maxTravel;
	return rtl ? clamp(travel, -maxTravel, 0) : clamp(travel, 0, maxTravel);
}
/** The scroll position after the thumb was dragged `delta` px from where a drag began at `startOffset`. */
function scrollOffsetFromThumbDrag(startOffset, delta, maxTravel, content, viewport) {
	return startOffset + delta / maxTravel * (content - viewport);
}
/** The scroll position that puts the thumb's centre under a press on the track. */
function scrollOffsetFromTrackPress({ pointer, thumb, trackPadding, thumbMargin, maxTravel, content, viewport, rtl, negativeOffsets }) {
	const ratio = (pointer - thumb / 2 - trackPadding + thumbMargin / 2) / maxTravel;
	const range = content - viewport;
	if (!rtl) return ratio * range;
	const fromEnd = (1 - ratio) * range;
	return negativeOffsets ? -fromEnd : fromEnd;
}
/** A threshold as four non-negative numbers. */
function normalizeEdgeThreshold(threshold) {
	if (typeof threshold === "number") {
		const value = Math.max(0, threshold);
		return {
			xStart: value,
			xEnd: value,
			yStart: value,
			yEnd: value
		};
	}
	return {
		xStart: Math.max(0, threshold?.xStart || 0),
		xEnd: Math.max(0, threshold?.xEnd || 0),
		yStart: Math.max(0, threshold?.yStart || 0),
		yEnd: Math.max(0, threshold?.yEnd || 0)
	};
}
/**
* Scroll distances from the start and end of each axis, normalised (snapped at the ends). An axis whose
* scrollbar is hidden has none, and `offsetX` is the raw `scrollLeft` (negated under RTL).
*/
function edgeDistances(viewport, content, offset, hidden, rtl) {
	const maxX = maxScrollOffset(content.width, viewport.width);
	const maxY = maxScrollOffset(content.height, viewport.height);
	const xStart = hidden.x ? 0 : normalizeScrollOffset(clamp(rtl ? -offset.x : offset.x, 0, maxX), maxX);
	const yStart = hidden.y ? 0 : normalizeScrollOffset(clamp(offset.y, 0, maxY), maxY);
	return {
		xStart,
		xEnd: hidden.x ? 0 : maxX - xStart,
		yStart,
		yEnd: hidden.y ? 0 : maxY - yStart
	};
}
/** Which edges have content past them: a distance beyond its threshold, on an axis that overflows. */
function overflowEdges(distances, threshold, hidden) {
	return {
		xStart: !hidden.x && distances.xStart > threshold.xStart,
		xEnd: !hidden.x && distances.xEnd > threshold.xEnd,
		yStart: !hidden.y && distances.yStart > threshold.yStart,
		yEnd: !hidden.y && distances.yEnd > threshold.yEnd
	};
}
//#endregion
export { MIN_THUMB_SIZE, SCROLL_EDGE_TOLERANCE, SCROLL_TIMEOUT, edgeDistances, isAxisHidden, maxScrollOffset, maxThumbTravel, normalizeEdgeThreshold, normalizeScrollOffset, overflowEdges, scrollOffsetFromThumbDrag, scrollOffsetFromTrackPress, thumbLength, thumbTranslation };

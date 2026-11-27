import { clamp } from "./math.js";
//#region src/core/swipe.ts
/** Movement under this many px never counts as a dismissal, whatever the popup's size. */
const SWIPE_MIN_THRESHOLD = 10;
/** A release at or above this speed (px per ms) in the dismiss direction closes, however short the drag. */
const SWIPE_FAST_VELOCITY = .5;
/** With snap points, a release at or above this speed moves toward the next point. */
const SNAP_VELOCITY_THRESHOLD = .5;
/** Converts a snap release's speed (px per ms) to px of extra travel. */
const SNAP_VELOCITY_MULTIPLIER = 300;
/** Speeds above this are treated as this when projecting a snap release. */
const MAX_SNAP_VELOCITY = 4;
/** Release animation: speed range (px per ms) the exit duration is derived from. */
const MIN_SWIPE_RELEASE_VELOCITY = .2;
/** Release animation: the top of the speed range (px per ms); faster releases count as this. */
const MAX_SWIPE_RELEASE_VELOCITY = 4;
/** Release animation: duration range in ms, and the range of the 0.1 to 1 scalar CSS reads as `--drawer-swipe-strength`. */
const MIN_SWIPE_RELEASE_DURATION_MS = 80;
/** Release animation: the longest exit duration in ms. */
const MAX_SWIPE_RELEASE_DURATION_MS = 360;
/** Release animation: the smallest `--drawer-swipe-strength` scalar (the fastest exit). */
const MIN_SWIPE_RELEASE_SCALAR = .1;
/** Release animation: the largest `--drawer-swipe-strength` scalar (the slowest exit). */
const MAX_SWIPE_RELEASE_SCALAR = 1;
/** A change of mind: moving back this many px from the furthest point cancels a single-direction swipe. */
const SWIPE_REVERSE_CANCEL_THRESHOLD = 10;
/** Speed is measured over at least this long a stretch of the whole gesture (ms), so a one-frame flick is not infinite. */
const MIN_VELOCITY_DURATION_MS = 50;
/** And over at least this long between two drag samples (ms). */
const MIN_RELEASE_VELOCITY_DURATION_MS = 16;
/** A last drag sample older than this (ms) at release means the pointer stopped: the release speed is 0. */
const MAX_RELEASE_VELOCITY_AGE_MS = 80;
/** A press must move this far (px) before it counts as a drag at all. */
const MIN_DRAG_THRESHOLD = 1;
/** Whether `direction` is on the horizontal axis (`left` or `right`). */
function isHorizontalDirection(direction) {
	return direction === "left" || direction === "right";
}
/** How far the pointer moved toward `direction`: positive is toward it, negative away. */
function swipeDisplacement(direction, deltaX, deltaY) {
	switch (direction) {
		case "up": return -deltaY;
		case "down": return deltaY;
		case "left": return -deltaX;
		case "right": return deltaX;
		default: return 0;
	}
}
/** The dismiss distance for a popup of `size` px along the swipe axis: half of it, never under the minimum. */
function swipeDismissThreshold(size) {
	return Math.max(size * .5, 10);
}
/** The allowed-directions record for a list of directions. */
function allowedDirections(directions) {
	return {
		left: directions.includes("left"),
		right: directions.includes("right"),
		up: directions.includes("up"),
		down: directions.includes("down")
	};
}
/** Movement away from every allowed direction is damped to a square root, so the popup resists instead of following the pointer. */
function dampSwipeDelta(deltaX, deltaY, allowed) {
	const root = (value) => value >= 0 ? value ** .5 : -(Math.abs(value) ** .5);
	const axis = (delta, negative, positive) => {
		if (!negative && delta < 0) return root(delta);
		if (!positive && delta > 0) return root(delta);
		return delta;
	};
	const horizontal = allowed.left || allowed.right;
	const vertical = allowed.up || allowed.down;
	return {
		x: horizontal ? axis(deltaX, allowed.left, allowed.right) : root(deltaX),
		y: vertical ? axis(deltaY, allowed.up, allowed.down) : root(deltaY)
	};
}
/** Which axis a gesture on a drawer that accepts both locks to, from the first real movement. */
function lockAxis(deltaX, deltaY) {
	return Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
}
/**
* The direction a movement points to, given the axis lock (when the gesture accepts both axes). `undefined`
* for no movement on the locked axis, and for no movement at all (the first move of a gesture re-bases its start, so its delta is 0: reading that as `left` would
* commit a toast that accepts both `left` and `right` to the wrong one; Base UI's has this quirk).
*/
function candidateDirection(deltaX, deltaY, lock) {
	if (deltaX === 0 && deltaY === 0) return void 0;
	if (lock === "vertical") return deltaY > 0 ? "down" : deltaY < 0 ? "up" : void 0;
	if (lock === "horizontal") return deltaX > 0 ? "right" : deltaX < 0 ? "left" : void 0;
	if (Math.abs(deltaX) >= Math.abs(deltaY)) return deltaX > 0 ? "right" : "left";
	return deltaY > 0 ? "down" : "up";
}
/** Whether the gesture accepts `direction`. */
function isDirectionAllowed(direction, allowed) {
	return allowed[direction];
}
/** Swipe progress 0 to 1: how far toward the edge, as a share of the popup's size (scaled by its current scale). */
function swipeProgress(displacement, size, scale = 1) {
	const full = size * (scale || 1);
	if (!(full > 0) || !(displacement > 0)) return 0;
	return clamp(displacement / full, 0, 1);
}
/** Speed (px per ms) over the whole gesture, with a floor on the duration so a quick flick is finite. */
function gestureVelocity(deltaX, deltaY, durationMs) {
	const duration = durationMs > 0 ? Math.max(durationMs, 50) : 0;
	return duration > 0 ? {
		x: deltaX / duration,
		y: deltaY / duration
	} : {
		x: 0,
		y: 0
	};
}
/** Creates a velocity tracker with no samples. */
function createVelocityTracker() {
	let last = null;
	let velocity = {
		x: 0,
		y: 0
	};
	return {
		record(x, y, time) {
			if (time === null) return;
			if (last && time > last.time) {
				const duration = Math.max(time - last.time, 16);
				velocity = {
					x: (x - last.x) / duration,
					y: (y - last.y) / duration
				};
			}
			last = {
				x,
				y,
				time
			};
		},
		release(x, y, endTime) {
			let out = velocity;
			if (last && endTime !== null && endTime >= last.time) {
				const age = endTime - last.time;
				if (age <= 80) {
					const duration = Math.max(age, 16);
					const vx = (x - last.x) / duration;
					const vy = (y - last.y) / duration;
					out = {
						x: vx !== 0 ? vx : out.x,
						y: vy !== 0 ? vy : out.y
					};
				} else out = {
					x: 0,
					y: 0
				};
			}
			return out;
		},
		reset() {
			last = null;
			velocity = {
				x: 0,
				y: 0
			};
		}
	};
}
/**
* A drawer without snap points: does this release dismiss it? Yes when it moved toward the edge and either
* left fast (average speed at least `SWIPE_FAST_VELOCITY`) or went past half of its size. Moving away from
* the edge, or no committed direction, never does.
*/
function shouldDismissOnRelease({ direction, deltaX, deltaY, velocityX, velocityY, size }) {
	if (!direction) return false;
	const delta = isHorizontalDirection(direction) ? deltaX : deltaY;
	if (!Number.isFinite(delta)) return false;
	const directional = direction === "left" || direction === "up" ? -delta : delta;
	if (directional <= 0) return false;
	const velocity = isHorizontalDirection(direction) ? velocityX : velocityY;
	if ((direction === "left" || direction === "up" ? -velocity : velocity) >= .5) return true;
	return directional > swipeDismissThreshold(size);
}
/**
* The 0.1 to 1 scalar a dismissing release writes as `--drawer-swipe-strength`: a fast flick gets a short
* exit, a slow drag past the threshold a long one. `null` when the release has no outward speed to speak of
* (CSS then keeps its default of 1).
*/
function releaseStrength(input) {
	const { direction, deltaX, deltaY, velocityX, velocityY, releaseVelocityX, releaseVelocityY, size, snapPointOffset } = input;
	if (!direction) return null;
	if (!Number.isFinite(size) || size <= 0) return null;
	const horizontal = isHorizontalDirection(direction);
	const axisDelta = horizontal ? deltaX : deltaY;
	let baseOffset = 0;
	if (direction === "down") baseOffset = snapPointOffset;
	else if (direction === "up") baseOffset = -snapPointOffset;
	const translation = baseOffset + axisDelta;
	const along = direction === "left" || direction === "up" ? -translation : translation;
	const remaining = Math.max(0, size - along);
	if (!Number.isFinite(remaining) || remaining <= 0) return null;
	const axisVelocity = horizontal ? releaseVelocityX : releaseVelocityY;
	const fallback = horizontal ? velocityX : velocityY;
	const resolved = Math.abs(axisVelocity) > 0 && Number.isFinite(axisVelocity) ? axisVelocity : fallback;
	const directional = direction === "left" || direction === "up" ? -resolved : resolved;
	if (!Number.isFinite(directional) || directional <= .2) return null;
	const speed = clamp(directional, MIN_SWIPE_RELEASE_VELOCITY, 4);
	const normalized = (clamp(remaining / speed, 80, 360) - 80) / 280;
	const scalar = clamp(MIN_SWIPE_RELEASE_SCALAR + normalized * .9, MIN_SWIPE_RELEASE_SCALAR, 1);
	return Number.isFinite(scalar) && scalar > 0 ? scalar : null;
}
/** A snap point in px, or `null` when it cannot be read (unknown unit, not finite, no viewport). */
function resolveSnapPointValue(snapPoint, viewportHeight, rootFontSize) {
	if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return null;
	if (typeof snapPoint === "number") {
		if (!Number.isFinite(snapPoint)) return null;
		return snapPoint <= 1 ? clamp(snapPoint, 0, 1) * viewportHeight : snapPoint;
	}
	const trimmed = snapPoint.trim();
	if (trimmed.endsWith("px")) {
		const value = Number.parseFloat(trimmed);
		return Number.isFinite(value) ? value : null;
	}
	if (trimmed.endsWith("rem")) {
		const value = Number.parseFloat(trimmed);
		return Number.isFinite(value) ? value * rootFontSize : null;
	}
	return null;
}
/**
* Every snap point as a height and an offset, clamped to what the popup can show. Points that land within a
* px of another resolve to one (the LAST of them wins), and an unreadable point is dropped. Empty until the
* viewport and the popup have a size.
*/
function resolveSnapPoints(snapPoints, measure) {
	const { viewportHeight, popupHeight, rootFontSize } = measure;
	if (!snapPoints || snapPoints.length === 0 || viewportHeight <= 0 || popupHeight <= 0) return [];
	const maxHeight = Math.min(popupHeight, viewportHeight);
	if (!Number.isFinite(maxHeight) || maxHeight <= 0) return [];
	const resolved = [];
	for (const value of snapPoints) {
		const height = resolveSnapPointValue(value, viewportHeight, rootFontSize);
		if (height === null || !Number.isFinite(height)) continue;
		const clamped = clamp(height, 0, maxHeight);
		resolved.push({
			value,
			height: clamped,
			offset: Math.max(0, popupHeight - clamped)
		});
	}
	if (resolved.length <= 1) return resolved;
	const deduped = [];
	const seen = [];
	for (let index = resolved.length - 1; index >= 0; index -= 1) {
		const point = resolved[index];
		if (seen.some((height) => Math.abs(height - point.height) <= 1)) continue;
		seen.push(point.height);
		deduped.push(point);
	}
	return deduped.toReversed();
}
/** The point whose height is nearest `height` (the first on a tie), or null for none. */
function findClosestSnapPoint(height, points) {
	let closest = null;
	let distance = Number.POSITIVE_INFINITY;
	for (const point of points) {
		const d = Math.abs(point.height - height);
		if (d < distance) {
			distance = d;
			closest = point;
		}
	}
	return closest;
}
/**
* The resolved point the active snap point stands for: the exact match, else the nearest point to where the
* value resolves (a controlled value that is not in the list), else nothing (`null` active: closed).
*/
function resolveActiveSnapPoint(active, points, measure) {
	if (active === void 0) return points[0];
	if (active === null) return void 0;
	const exact = points.find((point) => Object.is(point.value, active));
	if (exact) return exact;
	const maxHeight = Math.min(measure.popupHeight, measure.viewportHeight);
	const height = resolveSnapPointValue(active, measure.viewportHeight, measure.rootFontSize);
	if (height === null || !Number.isFinite(height)) return void 0;
	return findClosestSnapPoint(clamp(height, 0, maxHeight), points) ?? void 0;
}
/** Offsets span between the highest point and the next one down: swipe progress runs 0 to 1 over this range. */
function snapPointRange(points) {
	if (points.length < 2) return null;
	const offsets = points.map((point) => point.offset).filter((offset) => Number.isFinite(offset)).toSorted((a, b) => a - b);
	if (offsets.length < 2) return null;
	const minOffset = offsets[0];
	const next = offsets[1];
	const max = offsets[offsets.length - 1];
	let range = next - minOffset;
	if (!Number.isFinite(range) || range <= 0) {
		const fallback = max - minOffset;
		if (!Number.isFinite(fallback) || fallback <= 0) return null;
		range = fallback;
	}
	return {
		minOffset,
		range
	};
}
/**
* What a release does on a drawer with snap points. The drag target is the current offset plus the drag
* (clamped to the popup); a fast release projects further (`SNAP_VELOCITY_MULTIPLIER` px per px/ms). The
* result is the nearest point, or CLOSE when the fully hidden position (offset = popup height) is nearer than
* any point or the fling was fast and downward. In sequential mode a fast fling past the adjacent point
* stops at it, and a fast fling past the lowest point closes.
*/
function decideSnapRelease(input) {
	const { swipeDirection, deltaY, velocityY, releaseVelocityY, points, currentOffset, popupHeight, sequential } = input;
	if (!popupHeight || points.length === 0) return { kind: "none" };
	const dragDelta = swipeDirection === "down" ? deltaY : -deltaY;
	if (!Number.isFinite(dragDelta)) return { kind: "none" };
	const dragDirection = Math.sign(dragDelta);
	const releaseDirectional = swipeDirection === "down" ? releaseVelocityY : -releaseVelocityY;
	const fallbackDirectional = swipeDirection === "down" ? velocityY : -velocityY;
	let directional = Number.isFinite(releaseDirectional) ? releaseDirectional : fallbackDirectional;
	if (dragDirection !== 0 && Math.abs(dragDelta) >= 10 && Number.isFinite(directional)) {
		const velocityDirection = Math.sign(directional);
		if (velocityDirection !== 0 && velocityDirection !== dragDirection) directional = fallbackDirectional;
	}
	const dragTarget = clamp(currentOffset + dragDelta, 0, popupHeight);
	const velocityOffset = Number.isFinite(directional) && Math.abs(directional) >= .5 ? clamp(directional, -4, 4) * 300 : 0;
	const target = sequential ? dragTarget : clamp(dragTarget + velocityOffset, 0, popupHeight);
	if (sequential) {
		const ordered = points.toSorted((a, b) => a.offset - b.offset);
		let currentIndex = 0;
		let best = Math.abs(currentOffset - ordered[0].offset);
		for (let index = 1; index < ordered.length; index += 1) {
			const d = Math.abs(currentOffset - ordered[index].offset);
			if (d < best) {
				best = d;
				currentIndex = index;
			}
		}
		let targetPoint = ordered[0];
		best = Math.abs(target - targetPoint.offset);
		for (const point of ordered) {
			const d = Math.abs(target - point.offset);
			if (d < best) {
				best = d;
				targetPoint = point;
			}
		}
		const velocityDirection = Math.sign(directional);
		const advance = dragDirection !== 0 && velocityDirection !== 0 && velocityDirection === dragDirection && Math.abs(directional) >= .5;
		let effectiveTarget = target;
		if (advance) {
			const adjacentIndex = clamp(currentIndex + dragDirection, 0, ordered.length - 1);
			if (adjacentIndex !== currentIndex) {
				const adjacent = ordered[adjacentIndex];
				if (dragDirection > 0 ? target < adjacent.offset : target > adjacent.offset) {
					targetPoint = adjacent;
					effectiveTarget = adjacent.offset;
				}
			} else if (dragDirection > 0) return { kind: "close" };
		}
		return Math.abs(effectiveTarget - popupHeight) < Math.abs(effectiveTarget - targetPoint.offset) ? { kind: "close" } : {
			kind: "snap",
			value: targetPoint.value
		};
	}
	if (directional >= .5 && dragDelta > 0) return { kind: "close" };
	let closest = points[0];
	let best = Math.abs(target - closest.offset);
	for (const point of points) {
		const d = Math.abs(target - point.offset);
		if (d < best) {
			best = d;
			closest = point;
		}
	}
	return Math.abs(target - popupHeight) < best ? { kind: "close" } : {
		kind: "snap",
		value: closest.value
	};
}
/**
* Whether the drawer is dismissed from the START edge of a scroll container (scrolled to its top for a
* `down` drawer, to its left for a `right` one) or from its END edge; `null` when the swipe direction is
* not on this axis, so the container always scrolls.
*/
function dismissFromStartEdge(direction, axis) {
	if (axis === "vertical") return direction === "down" ? true : direction === "up" ? false : null;
	return direction === "right" ? true : direction === "left" ? false : null;
}
/** A press that begins on a scroll container may start a swipe only when the container sits at the edge the swipe starts from. */
function isAtSwipeStartEdge(metrics, axis, direction) {
	const start = dismissFromStartEdge(direction, axis);
	if (start === null) return false;
	return start ? metrics.offset <= 0 : metrics.offset >= metrics.max;
}
/** A move that began on a scroll container hands over to the swipe when it goes toward dismissal AND the container is at that edge. */
function canSwipeFromScrollEdge(metrics, axis, direction, delta) {
	const start = dismissFromStartEdge(direction, axis);
	if (start === null) return false;
	if (!(start ? delta > 0 : delta < 0)) return false;
	return start ? metrics.offset <= 0 : metrics.offset >= metrics.max;
}
/**
* A touch that starts on a drawer containing a cross-axis scroller (a horizontal carousel in a bottom
* drawer) keeps its native scroll when the gesture is mostly across: at least 6 px across and more than 2 px
* further across than along.
*/
function shouldPreserveCrossAxisScroll(alongDrawerAxis, acrossDrawerAxis) {
	const along = Math.abs(alongDrawerAxis);
	const across = Math.abs(acrossDrawerAxis);
	if (across < 6 || across <= along + 2) return false;
	return true;
}
/** The pending-move variant: whether a swipe may begin from a scroll container's edge given the first moves (`null` when neither axis moved). */
function canSwipeFromScrollEdgeOnPendingMove(scroll, deltaX, deltaY, allowed) {
	const hasVertical = allowed.up || allowed.down;
	const hasHorizontal = allowed.left || allowed.right;
	const absX = Math.abs(deltaX);
	const absY = Math.abs(deltaY);
	if (hasVertical && deltaY !== 0 && (!hasHorizontal || absY >= absX)) {
		const atTop = scroll.vertical.offset <= 0;
		const atBottom = scroll.vertical.offset >= scroll.vertical.max;
		return deltaY > 0 && atTop && allowed.down || deltaY < 0 && atBottom && allowed.up;
	}
	if (hasHorizontal && deltaX !== 0 && (!hasVertical || absX > absY)) {
		const atLeft = scroll.horizontal.offset <= 0;
		const atRight = scroll.horizontal.offset >= scroll.horizontal.max;
		return deltaX > 0 && atLeft && allowed.right || deltaX < 0 && atRight && allowed.left;
	}
	return null;
}
//#endregion
export { MAX_RELEASE_VELOCITY_AGE_MS, MAX_SNAP_VELOCITY, MAX_SWIPE_RELEASE_DURATION_MS, MAX_SWIPE_RELEASE_SCALAR, MAX_SWIPE_RELEASE_VELOCITY, MIN_DRAG_THRESHOLD, MIN_RELEASE_VELOCITY_DURATION_MS, MIN_SWIPE_RELEASE_DURATION_MS, MIN_SWIPE_RELEASE_SCALAR, MIN_SWIPE_RELEASE_VELOCITY, MIN_VELOCITY_DURATION_MS, SNAP_VELOCITY_MULTIPLIER, SNAP_VELOCITY_THRESHOLD, SWIPE_FAST_VELOCITY, SWIPE_MIN_THRESHOLD, SWIPE_REVERSE_CANCEL_THRESHOLD, allowedDirections, canSwipeFromScrollEdge, canSwipeFromScrollEdgeOnPendingMove, candidateDirection, createVelocityTracker, dampSwipeDelta, decideSnapRelease, dismissFromStartEdge, findClosestSnapPoint, gestureVelocity, isAtSwipeStartEdge, isDirectionAllowed, isHorizontalDirection, lockAxis, releaseStrength, resolveActiveSnapPoint, resolveSnapPointValue, resolveSnapPoints, shouldDismissOnRelease, shouldPreserveCrossAxisScroll, snapPointRange, swipeDismissThreshold, swipeDisplacement, swipeProgress };

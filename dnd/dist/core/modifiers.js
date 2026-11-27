import { rectCenter, translateRect } from "./geometry.js";
//#region src/core/modifiers.ts
/** Runs `modifiers` left to right, each on the previous one's output. No modifiers = the input transform. */
function applyModifiers(modifiers, input) {
	let transform = input.transform;
	for (const modifier of modifiers) transform = modifier({
		...input,
		transform
	});
	return transform;
}
/** One modifier made of several, for passing a preset pipeline around as a single value. */
function composeModifiers(...modifiers) {
	return (input) => applyModifiers(modifiers, input);
}
/** Keeps movement on one axis (D79): `"y"` for a vertical list, `"x"` for a tab strip. */
function lockAxis(axis) {
	return ({ transform }) => axis === "x" ? {
		x: transform.x,
		y: 0
	} : {
		x: 0,
		y: transform.y
	};
}
/**
* Keeps the dragged box inside `bounds()` (D80). `bounds` is read on every move
* so a scrolling or resizing container stays correct; null = no bounds right
* now. A box larger than the bounds is pinned to the bounds' top-left.
* Without a source rect the pointer itself is kept inside.
*/
function restrictToBounds(bounds) {
	return ({ transform, sourceRect, origin }) => {
		const b = bounds();
		if (!b) return transform;
		const box = sourceRect ?? {
			left: origin.x,
			top: origin.y,
			width: 0,
			height: 0
		};
		const moved = translateRect(box, transform);
		const clamp = (pos, size, lo, span) => Math.max(lo, Math.min(pos, lo + span - size));
		const left = clamp(moved.left, box.width, b.left, b.width);
		const top = clamp(moved.top, box.height, b.top, b.height);
		return {
			x: left - box.left,
			y: top - box.top
		};
	};
}
/** Rounds the offset to multiples of `size` px (D81); `{ x, y }` for different steps per axis. Sizes ≤ 0 leave that axis free. */
function snapToGrid(size) {
	const step = typeof size === "number" ? {
		x: size,
		y: size
	} : size;
	const snap = (value, s) => s > 0 ? Math.round(value / s) * s : value;
	return ({ transform }) => ({
		x: snap(transform.x, step.x),
		y: snap(transform.y, step.y)
	});
}
/** What part of the dragged box `magneticSnap` aligns with a snap point. */
const SNAP_ANCHORS = ["top-left", "center"];
/**
* Pulls the box onto the nearest snap point when its anchor is within `radius`
* (D82), per axis, so it can snap to a vertical guide while moving freely along
* it. Outside the radius the offset passes through.
*/
function magneticSnap(options) {
	return ({ transform, sourceRect, origin }) => {
		const box = sourceRect ?? {
			left: origin.x,
			top: origin.y,
			width: 0,
			height: 0
		};
		const moved = translateRect(box, transform);
		const anchor = options.anchor === "center" ? rectCenter(moved) : {
			x: moved.left,
			y: moved.top
		};
		let dx = 0;
		let dy = 0;
		let bestX = options.radius;
		let bestY = options.radius;
		for (const p of options.points()) {
			const gx = Math.abs(p.x - anchor.x);
			const gy = Math.abs(p.y - anchor.y);
			if (gx <= bestX) {
				bestX = gx;
				dx = p.x - anchor.x;
			}
			if (gy <= bestY) {
				bestY = gy;
				dy = p.y - anchor.y;
			}
		}
		return {
			x: transform.x + dx,
			y: transform.y + dy
		};
	};
}
/**
* Centres the dragged box under the pointer (D83), ignoring where on the box
* the press started. Without a source rect it is a no-op (a point is already
* under the pointer).
*/
const snapCenterToCursor = ({ transform, pointer, sourceRect }) => {
	if (!sourceRect) return transform;
	const c = rectCenter(sourceRect);
	return {
		x: pointer.x - c.x,
		y: pointer.y - c.y
	};
};
//#endregion
export { SNAP_ANCHORS, applyModifiers, composeModifiers, lockAxis, magneticSnap, restrictToBounds, snapCenterToCursor, snapToGrid };

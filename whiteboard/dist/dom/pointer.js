import { screenToWorld } from "../core/camera.js";
//#region src/dom/pointer.ts
/** The pointer position relative to `el`'s top-left corner. */
function localPoint(event, el) {
	const r = el.getBoundingClientRect();
	return {
		x: event.clientX - r.left,
		y: event.clientY - r.top
	};
}
/** A pointer event in board terms. `mac` picks ⌘ (true) or Ctrl (false) as the Mod key. */
function toBoardPointer(event, el, camera, panKey = false, mac = false) {
	const screen = localPoint(event, el);
	return {
		screen,
		world: screenToWorld(camera, screen),
		shift: event.shiftKey,
		alt: event.altKey,
		mod: mac ? event.metaKey : event.ctrlKey,
		button: event.button,
		panKey
	};
}
/** Pixels per wheel "line" when the browser reports lines (Firefox). */
const LINE_PX = 16;
/** Zoom sensitivity per wheel pixel. */
const WHEEL_ZOOM = .0025;
/**
* What a wheel event means: Ctrl/⌘ + wheel (and trackpad pinch, which browsers send as ctrl-wheel)
* zooms around the pointer; a plain wheel pans, Shift turning vertical into horizontal.
*/
function readWheel(event) {
	const unit = event.deltaMode === 1 ? LINE_PX : event.deltaMode === 2 ? 400 : 1;
	const dx = event.deltaX * unit;
	const dy = event.deltaY * unit;
	if (event.ctrlKey || event.metaKey) return {
		kind: "zoom",
		factor: Math.exp(-dy * WHEEL_ZOOM)
	};
	return event.shiftKey && dx === 0 ? {
		kind: "pan",
		dx: -dy,
		dy: 0
	} : {
		kind: "pan",
		dx: -dx,
		dy: -dy
	};
}
//#endregion
export { localPoint, readWheel, toBoardPointer };

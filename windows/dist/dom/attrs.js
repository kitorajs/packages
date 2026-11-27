//#region src/dom/attrs.ts
/** On a window element: its window id. Written by `mount`; read by the hit test. */
const WINDOW_ATTR = "data-window-id";
/** On the title bar: a press here moves the window (W1). */
const TITLEBAR_ATTR = "data-window-titlebar";
/** Any other drag region inside a window: a toolbar, a frameless window's own area (W2, W124). */
const DRAG_REGION_ATTR = "data-window-drag";
/** Opt-out: a press inside an element carrying it never starts a move, whatever the element is (W4). */
const NO_DRAG_ATTR = "data-window-no-drag";
/** On a resize grip: its edge, one of `RESIZE_EDGES` (W6). The binding creates eight unless told not to. */
const EDGE_ATTR = "data-window-edge";
/** Mirrors the window's state (`normal`, `snapped`, …) so CSS can hide grips on a maximised window. */
const STATE_ATTR = "data-window-state";
/** Present on the focused window (styling hook). */
const FOCUSED_ATTR = "data-window-focused";
/** `"false"` when the window cannot be resized: CSS hides its grips. */
const RESIZABLE_ATTR = "data-window-resizable";
/** On a window while a gesture runs: `move` or `resize`. */
const GESTURE_ATTR = "data-window-gesture";
/** The snap ghost the binding draws during a move (W37's plain form; the ui layer draws the styled one). */
const SNAP_PREVIEW_ATTR = "data-window-snap-preview";
/** The full-desktop shield laid over iframes during a gesture (W105). */
const SHIELD_ATTR = "data-window-shield";
/** Marks the binding's one injected `<style>` per document or shadow root. */
const BASE_STYLE_ATTR = "data-window-base-style";
/** The gesture kinds a window can be in. */
const GESTURE_KINDS = ["move", "resize"];
/** Resize cursor per grip (W16): the CSS bidirectional cursors, so the arrow matches the axis on every platform. */
const EDGE_CURSORS = {
	n: "ns-resize",
	s: "ns-resize",
	e: "ew-resize",
	w: "ew-resize",
	ne: "nesw-resize",
	sw: "nesw-resize",
	nw: "nwse-resize",
	se: "nwse-resize"
};
/**
* Grip band on a fine pointer, in px (W7): eight times a 1 px border, the width
* the OSes use for their invisible resize borders. The band lies INSIDE the
* window box because `contain: paint` (W117) clips anything outside it.
*/
const FINE_GRIP_PX = 8;
/** Grip band on a coarse pointer (W106): a fingertip is ~10 mm, so the band doubles. */
const COARSE_GRIP_PX = 16;
/** A corner grip is this many bands long along each edge, so corners are easy to hit (W6). */
const CORNER_GRIP_FACTOR = 2;
/** Media query that selects the coarse band. */
const COARSE_POINTER_QUERY = "(pointer: coarse)";
/** Two presses on a drag region within this many ms are a double-click (W22). The OS defaults sit at 400–500 ms. */
const DOUBLE_CLICK_MS = 500;
/** …and within this many px of each other; further apart they are two separate clicks. */
const DOUBLE_CLICK_SLOP_PX = 6;
/**
* The z-index of the shield: above every window on the desktop (window z-indexes
* are bounded to base + count, W64), so an iframe under the pointer never takes
* the gesture's events.
*/
const SHIELD_Z = 2147483646;
/** A window's F6 region name (W98, the core's `KEYBOARD_REGION_ATTR`): `window-<id>`. */
function windowRegion(id) {
	return `window-${id}`;
}
//#endregion
export { BASE_STYLE_ATTR, COARSE_GRIP_PX, COARSE_POINTER_QUERY, CORNER_GRIP_FACTOR, DOUBLE_CLICK_MS, DOUBLE_CLICK_SLOP_PX, DRAG_REGION_ATTR, EDGE_ATTR, EDGE_CURSORS, FINE_GRIP_PX, FOCUSED_ATTR, GESTURE_ATTR, GESTURE_KINDS, NO_DRAG_ATTR, RESIZABLE_ATTR, SHIELD_ATTR, SHIELD_Z, SNAP_PREVIEW_ATTR, STATE_ATTR, TITLEBAR_ATTR, WINDOW_ATTR, windowRegion };

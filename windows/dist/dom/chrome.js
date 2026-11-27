import { RESIZE_EDGES } from "../core/vocabulary.js";
import { BASE_STYLE_ATTR, DRAG_REGION_ATTR, EDGE_ATTR, EDGE_CURSORS, RESIZABLE_ATTR, SHIELD_ATTR, SHIELD_Z, SNAP_PREVIEW_ATTR, STATE_ATTR, TITLEBAR_ATTR, WINDOW_ATTR } from "./attrs.js";
//#region src/dom/chrome.ts
/**
* The base rules. Drag regions and grips take `touch-action: none` so a finger
* drags the window instead of panning the page (W103), and never select text;
* grips disappear where the core refuses a resize (maximised, fullscreen,
* minimised, collapsed via the frame height, or not resizable).
*/
const BASE_STYLE = [
	`[${TITLEBAR_ATTR}],[${DRAG_REGION_ATTR}],[${EDGE_ATTR}]{touch-action:none;user-select:none;-webkit-user-select:none}`,
	`[${WINDOW_ATTR}][${STATE_ATTR}="maximized"]>[${EDGE_ATTR}],[${WINDOW_ATTR}][${STATE_ATTR}="fullscreen"]>[${EDGE_ATTR}],[${WINDOW_ATTR}][${RESIZABLE_ATTR}="false"]>[${EDGE_ATTR}]{display:none}`,
	`[${SNAP_PREVIEW_ATTR}]{background:var(--window-snap-preview-bg,color-mix(in srgb,Highlight 18%,transparent));outline:2px solid var(--window-snap-preview-border,Highlight);outline-offset:-2px;border-radius:var(--window-snap-preview-radius,6px)}`
].join("\n");
/** Injects `BASE_STYLE` once into the document head or the shadow root that holds `el`. */
function ensureBaseStyle(el) {
	const root = el.getRootNode();
	const host = root instanceof ShadowRoot ? root : el.ownerDocument.head;
	if (host.querySelector(`style[data-window-base-style]`)) return;
	const style = el.ownerDocument.createElement("style");
	style.setAttribute(BASE_STYLE_ATTR, "");
	style.textContent = BASE_STYLE;
	host.append(style);
}
/** The grip band for the current primary pointer (W7, W106). Read when a window mounts. */
function gripBand(view) {
	return view?.matchMedia?.("(pointer: coarse)").matches ?? false ? 16 : 8;
}
/**
* Inline placement of one grip inside the window box: `band` px thick, corners
* `CORNER_GRIP_FACTOR` bands long. The top edge and the top corners stay at the
* fine band whatever the pointer: the title bar lives there, and a coarse band
* would turn a finger on the title (a move) into a resize from the top (found
* by the touch check in `task windows:drag`). Top corners are long and thin for
* the same reason, so the title bar's buttons stay pressable.
*/
function gripStyle(edge, band) {
	const corner = `${band * 2}px`;
	const thick = `${band}px`;
	const top = `${Math.min(band, 8)}px`;
	const north = edge.includes("n");
	const south = edge.includes("s");
	const west = edge.includes("w");
	const east = edge.includes("e");
	const isCorner = edge.length === 2;
	return {
		position: "absolute",
		zIndex: isCorner ? "3" : "2",
		cursor: EDGE_CURSORS[edge],
		top: north ? "0" : south ? "" : top,
		bottom: south ? "0" : north ? "" : corner,
		left: west ? "0" : east ? "" : corner,
		right: east ? "0" : west ? "" : corner,
		width: isCorner ? corner : west || east ? thick : "",
		height: north ? top : isCorner ? corner : south ? thick : ""
	};
}
/** Appends the eight grips to `windowEl`; returns their removal. */
function createGrips(windowEl, band) {
	const grips = RESIZE_EDGES.map((edge) => {
		const grip = windowEl.ownerDocument.createElement("div");
		grip.setAttribute(EDGE_ATTR, edge);
		grip.setAttribute("aria-hidden", "true");
		Object.assign(grip.style, gripStyle(edge, band));
		windowEl.append(grip);
		return grip;
	});
	return () => {
		for (const grip of grips) grip.remove();
	};
}
/** Places an absolutely positioned overlay element at `rect` in desktop px. */
function placeAt(el, rect) {
	el.style.left = `${rect.left}px`;
	el.style.top = `${rect.top}px`;
	el.style.width = `${rect.width}px`;
	el.style.height = `${rect.height}px`;
}
/** The snap ghost: hidden until a move has a target; never takes a pointer. */
function createSnapPreview(doc) {
	const el = doc.createElement("div");
	el.setAttribute(SNAP_PREVIEW_ATTR, "");
	el.setAttribute("aria-hidden", "true");
	Object.assign(el.style, {
		position: "absolute",
		pointerEvents: "none",
		display: "none",
		boxSizing: "border-box"
	});
	return el;
}
/** The shield over the whole desktop during a gesture, carrying the gesture's cursor (W105, W16). */
function createShield(doc, cursor) {
	const el = doc.createElement("div");
	el.setAttribute(SHIELD_ATTR, "");
	el.setAttribute("aria-hidden", "true");
	Object.assign(el.style, {
		position: "absolute",
		inset: "0",
		zIndex: String(SHIELD_Z),
		cursor,
		background: "transparent"
	});
	return el;
}
//#endregion
export { BASE_STYLE, createGrips, createShield, createSnapPreview, ensureBaseStyle, gripBand, gripStyle, placeAt };

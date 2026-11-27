import { RESIZE_EDGES, isMember } from "../core/vocabulary.js";
import { EDGE_ATTR, NO_DRAG_ATTR } from "./attrs.js";
import { pressHitsInteractive } from "@kitora/dnd";
//#region src/dom/hit.ts
/**
* Elements inside a drag region that keep their own press beyond the dnd kit's
* interactive list: tabs in a title bar switch tabs, and the windows opt-out
* marker. Combined with `INTERACTIVE_SELECTOR` through `pressHitsInteractive`.
*/
const WINDOW_INTERACTIVE_SELECTOR = [
	"[role='tab']",
	"[role='button']",
	"[role='menuitem']",
	"summary",
	`[${NO_DRAG_ATTR}]`
].join(",");
function hitsWindowInteractive(path, boundary) {
	if (pressHitsInteractive(path, boundary)) return true;
	for (const el of path) {
		if (el === boundary) return false;
		if (el.matches(WINDOW_INTERACTIVE_SELECTOR)) return true;
	}
	return false;
}
/**
* Classifies a press whose composed path is `path` (innermost first). `windows`
* maps the mounted window elements to their ids; the first one on the path owns
* the press, so a window nested in another window's content is its own.
* `anywhere` = the move modifier is held (W3): any press in the window moves it,
* except on a grip.
*/
function resolvePress(path, windows, anywhere) {
	const at = path.findIndex((el) => windows.has(el));
	const windowEl = at < 0 ? void 0 : path[at];
	const id = windowEl ? windows.get(windowEl) : void 0;
	if (!windowEl || id === void 0) return null;
	const inside = path.slice(0, at);
	for (const el of inside) {
		const edge = el.getAttribute(EDGE_ATTR);
		if (edge !== null && isMember(RESIZE_EDGES, edge)) return {
			kind: "resize",
			id,
			handle: el,
			edge
		};
	}
	if (anywhere) return {
		kind: "move",
		id,
		handle: windowEl,
		region: false
	};
	const handle = inside.find((el) => el.hasAttribute("data-window-titlebar") || el.hasAttribute("data-window-drag"));
	if (handle && !hitsWindowInteractive(path, handle)) return {
		kind: "move",
		id,
		handle,
		region: true
	};
	return {
		kind: "focus",
		id
	};
}
//#endregion
export { WINDOW_INTERACTIVE_SELECTOR, resolvePress };

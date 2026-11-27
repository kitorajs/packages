//#region src/dom/env.ts
/** Marks a registered draggable; its value is the draggable id. The pointer and keyboard sensors find sources by it. */
const DRAGGABLE_ATTR = "data-dnd-draggable";
/** Marks a registered drop target; its value is the target id. */
const DROPPABLE_ATTR = "data-dnd-droppable";
/** Marks a handle: when a draggable contains one, only a press on a handle starts a drag (D16 builds on it). */
const HANDLE_ATTR = "data-dnd-handle";
/**
* An external handle (D17): an element anywhere in the document, outside the
* draggable, whose value is the id of the draggable a press on it drags (a
* toolbar grip, a row number in another column).
*/
const HANDLE_FOR_ATTR = "data-dnd-handle-for";
/** Opt-out marker: a press inside an element carrying it never starts a drag (D18), whatever the element is. */
const NO_DRAG_ATTR = "data-dnd-no-drag";
/** True when a DOM exists (a browser or jsdom), false on a server or in a worker. */
function hasDom() {
	return typeof document !== "undefined" && typeof window !== "undefined";
}
/** True when the browser has Pointer Events (D129); without them the pointer sensor attaches nothing rather than half-working. */
function supportsPointerEvents() {
	return hasDom() && typeof PointerEvent !== "undefined";
}
/** The pointer kind for a `PointerEvent.pointerType` (D4: pen is its own kind). An unknown or empty type counts as mouse. */
function pointerKindOf(pointerType) {
	if (pointerType === "touch" || pointerType === "pen") return pointerType;
	return "mouse";
}
/**
* The parent of `node` across shadow boundaries (D145): a slotted node's slot,
* else its parent element, else the host of the shadow root it sits in.
*/
function composedParent(node) {
	if (node.assignedSlot) return node.assignedSlot;
	if (node.parentElement) return node.parentElement;
	const root = node.getRootNode();
	return root instanceof ShadowRoot ? root.host : null;
}
/** Elements on an event's composed path, innermost first, so a press inside an open shadow root still finds its draggable (D145). */
function eventElements(event) {
	const path = event.composedPath();
	return (path.length > 0 ? path : [event.target]).filter((n) => n instanceof Element);
}
/** `el.matches(":dir(rtl)")`, or null where the engine does not know the selector (it throws a SyntaxError). */
function matchesDir(el) {
	try {
		return el.matches(":dir(rtl)");
	} catch {
		return null;
	}
}
/**
* Whether `el` lays out right-to-left, for direction-aware maths. The
* document's directionality (`dir` attributes, through `:dir(rtl)`) answers
* where the selector exists, so a CSS-only `direction: rtl` without `dir` is
* not seen there (use `dir`, as HTML asks); elsewhere the computed `direction`,
* and an engine that does not compute it (jsdom) the nearest `dir` attribute.
*/
function isRtl(el) {
	const fromSelector = matchesDir(el);
	if (fromSelector !== null) return fromSelector;
	const computed = getComputedStyle(el).direction;
	if (computed === "rtl" || computed === "ltr") return computed === "rtl";
	return el.closest("[dir]")?.getAttribute("dir") === "rtl";
}
/**
* Set on a registered draggable or drop target to the `engineId` of the engine that owns it.
* Sensors listen on the whole document, and two engines on one page may both
* have an item "Item 1"; a sensor presses only elements its engine owns.
*/
const OWNER_ATTR = "data-dnd-owner";
/** True when `el` belongs to the engine `engineId` (an untagged element, from a binding that does not tag, counts as anyone's). */
function ownedBy(el, engineId) {
	const owner = el.getAttribute(OWNER_ATTR);
	return owner === null || owner === engineId;
}
/**
* The registered draggable element whose id is `id` in `doc`, without building
* a selector from the id (ids may hold any character); with `engineId`, only
* one that engine owns.
*/
function draggableById(doc, id, engineId) {
	for (const el of doc.querySelectorAll(`[${DRAGGABLE_ATTR}]`)) if (el.getAttribute("data-dnd-draggable") === id && (engineId === void 0 || ownedBy(el, engineId))) return el;
	return null;
}
/**
* Picks the keyboard / screen-reader model for every draggable under it
* (D108–D110): `grab-arrow` (the default), `menu` (no keyboard
* pick-up; a "Move to…" menu per item does the moving) or `clipboard`
* (Tab-to-target: pick up, Tab / Shift+Tab between drop targets, drop).
* Read from the nearest ancestor, so one page can mix surfaces.
*/
const A11Y_POLICY_ATTR = "data-dnd-a11y";
/**
* What the arrow keys do during a keyboard drag of an item under it:
* `step` (the default) steps through the drop targets; `depth` keeps the
* vertical arrows on the targets and turns the horizontal ones into a nudge of
* one {@link KEYBOARD_STEP_ATTR} (a tree's indent: outdent / indent); `free`
* makes every arrow a nudge in two dimensions (a canvas, which has one target).
*/
const KEYBOARD_MODE_ATTR = "data-dnd-keyboard";
/** The px one nudge moves in `depth` and `free` keyboard modes; read beside {@link KEYBOARD_MODE_ATTR}. */
const KEYBOARD_STEP_ATTR = "data-dnd-step";
/** The keyboard modes {@link KEYBOARD_MODE_ATTR} takes. */
const KEYBOARD_MODES = [
	"step",
	"depth",
	"free"
];
/**
* The name announcements use for a draggable or a target (D105). Optional:
* without it the kit reads `aria-label`, then the element's text. Set it when
* the visible text is not a good spoken name ("Card 3" instead of a whole
* card's body).
*/
const LABEL_ATTR = "data-dnd-label";
/**
* True when `el` can take a keyboard drop (D152): in the document, not inside
* `hidden` or `inert`, rendered (`checkVisibility` where the engine has it)
* and with a box. A collapsed folder's children and a closed column fail it.
*/
function isVisibleTarget(el) {
	if (!el.isConnected || el.closest("[hidden], [inert]")) return false;
	if (typeof el.checkVisibility === "function" && !el.checkVisibility()) return false;
	const r = el.getBoundingClientRect();
	return r.width > 0 || r.height > 0;
}
//#endregion
export { A11Y_POLICY_ATTR, DRAGGABLE_ATTR, DROPPABLE_ATTR, HANDLE_ATTR, HANDLE_FOR_ATTR, KEYBOARD_MODES, KEYBOARD_MODE_ATTR, KEYBOARD_STEP_ATTR, LABEL_ATTR, NO_DRAG_ATTR, OWNER_ATTR, composedParent, draggableById, eventElements, hasDom, isRtl, isVisibleTarget, ownedBy, pointerKindOf, supportsPointerEvents };

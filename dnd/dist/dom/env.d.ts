import { PointerKind } from "../core/vocabulary.js";
//#region src/dom/env.d.ts
/** Marks a registered draggable; its value is the draggable id. The pointer and keyboard sensors find sources by it. */
export declare const DRAGGABLE_ATTR = "data-dnd-draggable";
/** Marks a registered drop target; its value is the target id. */
export declare const DROPPABLE_ATTR = "data-dnd-droppable";
/** Marks a handle: when a draggable contains one, only a press on a handle starts a drag (D16 builds on it). */
export declare const HANDLE_ATTR = "data-dnd-handle";
/**
 * An external handle (D17): an element anywhere in the document, outside the
 * draggable, whose value is the id of the draggable a press on it drags (a
 * toolbar grip, a row number in another column).
 */
export declare const HANDLE_FOR_ATTR = "data-dnd-handle-for";
/** Opt-out marker: a press inside an element carrying it never starts a drag (D18), whatever the element is. */
export declare const NO_DRAG_ATTR = "data-dnd-no-drag";
/** True when a DOM exists (a browser or jsdom), false on a server or in a worker. */
export declare function hasDom(): boolean;
/** True when the browser has Pointer Events (D129); without them the pointer sensor attaches nothing rather than half-working. */
export declare function supportsPointerEvents(): boolean;
/** The pointer kind for a `PointerEvent.pointerType` (D4: pen is its own kind). An unknown or empty type counts as mouse. */
export declare function pointerKindOf(pointerType: string): Extract<PointerKind, "mouse" | "touch" | "pen">;
/**
 * The parent of `node` across shadow boundaries (D145): a slotted node's slot,
 * else its parent element, else the host of the shadow root it sits in.
 */
export declare function composedParent(node: Element): Element | null;
/** Elements on an event's composed path, innermost first, so a press inside an open shadow root still finds its draggable (D145). */
export declare function eventElements(event: Event): Element[];
/**
 * Whether `el` lays out right-to-left, for direction-aware maths. The
 * document's directionality (`dir` attributes, through `:dir(rtl)`) answers
 * where the selector exists, so a CSS-only `direction: rtl` without `dir` is
 * not seen there (use `dir`, as HTML asks); elsewhere the computed `direction`,
 * and an engine that does not compute it (jsdom) the nearest `dir` attribute.
 */
export declare function isRtl(el: Element): boolean;
/**
 * Set on a registered draggable or drop target to the `engineId` of the engine that owns it.
 * Sensors listen on the whole document, and two engines on one page may both
 * have an item "Item 1"; a sensor presses only elements its engine owns.
 */
export declare const OWNER_ATTR = "data-dnd-owner";
/** True when `el` belongs to the engine `engineId` (an untagged element, from a binding that does not tag, counts as anyone's). */
export declare function ownedBy(el: Element, engineId: string): boolean;
/**
 * The registered draggable element whose id is `id` in `doc`, without building
 * a selector from the id (ids may hold any character); with `engineId`, only
 * one that engine owns.
 */
export declare function draggableById(doc: Document, id: string, engineId?: string): Element | null;
/**
 * Picks the keyboard / screen-reader model for every draggable under it
 * (D108–D110): `grab-arrow` (the default), `menu` (no keyboard
 * pick-up; a "Move to…" menu per item does the moving) or `clipboard`
 * (Tab-to-target: pick up, Tab / Shift+Tab between drop targets, drop).
 * Read from the nearest ancestor, so one page can mix surfaces.
 */
export declare const A11Y_POLICY_ATTR = "data-dnd-a11y";
/**
 * What the arrow keys do during a keyboard drag of an item under it:
 * `step` (the default) steps through the drop targets; `depth` keeps the
 * vertical arrows on the targets and turns the horizontal ones into a nudge of
 * one {@link KEYBOARD_STEP_ATTR} (a tree's indent: outdent / indent); `free`
 * makes every arrow a nudge in two dimensions (a canvas, which has one target).
 */
export declare const KEYBOARD_MODE_ATTR = "data-dnd-keyboard";
/** The px one nudge moves in `depth` and `free` keyboard modes; read beside {@link KEYBOARD_MODE_ATTR}. */
export declare const KEYBOARD_STEP_ATTR = "data-dnd-step";
/** The keyboard modes {@link KEYBOARD_MODE_ATTR} takes. */
export declare const KEYBOARD_MODES: readonly ["step", "depth", "free"];
/** A keyboard mode {@link KEYBOARD_MODE_ATTR} takes: one of `KEYBOARD_MODES`. */
export type KeyboardMode = (typeof KEYBOARD_MODES)[number];
/**
 * The name announcements use for a draggable or a target (D105). Optional:
 * without it the kit reads `aria-label`, then the element's text. Set it when
 * the visible text is not a good spoken name ("Card 3" instead of a whole
 * card's body).
 */
export declare const LABEL_ATTR = "data-dnd-label";
/**
 * True when `el` can take a keyboard drop (D152): in the document, not inside
 * `hidden` or `inert`, rendered (`checkVisibility` where the engine has it)
 * and with a box. A collapsed folder's children and a closed column fail it.
 */
export declare function isVisibleTarget(el: Element): boolean;
//#endregion
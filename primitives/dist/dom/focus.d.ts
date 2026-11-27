import { FocusTarget } from "../core/focus.js";
//#region src/dom/focus.d.ts
/**
 * Wraps one element as somewhere focus can go. Unavailable once it left the document (row deleted, menu
 * unmounted), is disabled or sits under `inert`, so a walk over several candidates moves on to the next.
 */
export declare function elementTarget(el: HTMLElement): FocusTarget;
/** The element focused right now (the implicit opener when no trigger is known), or null on the server or when nothing is focused. */
export declare function activeElementTarget(): FocusTarget | null;
/** A walk's last stop. Resolved lazily so a stack created during SSR never touches `document`. */
export declare const BODY_FOCUS_TARGET: FocusTarget;
/** The focused element, looking through open shadow roots (a shadow host reports itself as active). */
export declare function deepActiveElement(doc: Document): Element | null;
/**
 * May a closing layer move focus back to where it came from? Only when focus is still "left behind":
 * on nothing or the body (the content unmounted under it), or inside the closing content itself. When
 * the user has moved on (a non-modal panel closed by code while they type in the page) focus is theirs
 * and stays. `alsoLeftBehind` lets an owner add its own case, e.g. focus inside a sibling layer that is
 * closing too (the overlay stack passes "inside a layer that is no longer live").
 */
export declare function focusLeftBehind(content: HTMLElement | null, alsoLeftBehind?: (active: Element) => boolean): boolean;
//#endregion
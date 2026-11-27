//#region src/nav/focus.d.ts
/** Natively tabbable elements plus explicit `tabindex`; filtered by `isTabbable` for `-1`, hidden and inert. */
export declare const TABBABLE_SELECTOR: string;
/** An element that can take focus (`focus()` and `tabIndex`), from any realm. */
export type Focusable = Element & HTMLOrSVGElement;
/** True when `value` is an element that can take focus (has `focus()` and `tabIndex`), from any realm. */
export declare function isFocusable(value: unknown): value is Focusable;
/** True when `el` is hidden or inert by attribute (itself or an ancestor); layout is not read, so it works in jsdom. */
export declare function isHiddenOrInert(el: Element): boolean;
/** Focusable by Tab: matches the selector, `tabIndex >= 0`, not hidden or inert. */
export declare function isTabbable(el: Element): el is Focusable;
/** The first tabbable element inside `root` (not `root` itself), or `null`. */
export declare function firstTabbable(root: Element): Focusable | null;
/**
 * Focuses `el`, giving it `tabindex="-1"` first when it is not focusable on its
 * own (a region or a list container), so focus never falls to `body`.
 */
export declare function focusElement(el: Element, options?: FocusOptions): boolean;
//#endregion
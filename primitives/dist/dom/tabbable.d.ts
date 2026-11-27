//#region src/dom/tabbable.d.ts
/** Like `container.contains(node)` but looking through shadow roots: a node inside a shadow root inside `container` is contained. */
export declare function composedContains(container: Node, node: Node | null): boolean;
/** True when `el` can take focus from a script or a click (tabindex -1 included), not necessarily from Tab. */
export declare function isFocusable(el: Element): el is HTMLElement;
/** True when Tab stops on `el`: focusable, `tabindex >= 0`, and not a radio its group skips. */
export declare function isTabbable(el: Element): el is HTMLElement;
/** Every focusable element under `root` in DOM order, open shadow roots and slots followed. `root` itself is not included. */
export declare function focusables(root: ParentNode): HTMLElement[];
/**
 * Every tab stop under `root` in the order Tab visits them: positive `tabindex` ascending first, then the
 * zeros in DOM order. Open shadow roots and slots are followed, closed shadow roots cannot be. `root`
 * itself is not included.
 */
export declare function tabbables(root: ParentNode): HTMLElement[];
/**
 * The tab stop after (`backwards` false) or before `from` in its document, skipping stops `skip` rejects.
 * Wraps at the ends by default (null only when nothing else is a stop); with `wrap` false it stops at
 * the ends and answers null there, which is what "is there a stop between here and the edge" needs.
 */
export declare function adjacentTabbable(from: Element, backwards: boolean, skip?: (el: HTMLElement) => boolean, wrap?: boolean): HTMLElement | null;
//#endregion
//#region src/dom/node-type.d.ts
/** A DOM node from any realm. */
export declare function isNodeLike(value: unknown): value is Node;
/** An element from any realm. */
export declare function isElementNode(value: unknown): value is Element;
/** An element that can take focus and carries an inline style (HTML or SVG), from any realm. */
export declare function isFocusableElementNode(value: unknown): value is HTMLElement | SVGElement;
/** An HTML element from any realm (SVG and MathML elements are not). */
export declare function isHtmlElementNode(value: unknown): value is HTMLElement;
/** A mouse or pointer event from any realm (a keyboard event carries no `button`). */
export declare function isMouseEventLike(value: unknown): value is MouseEvent;
/** The innermost element an event came from, looking into open shadow roots (`event.target` is retargeted to the host). */
export declare function eventTargetElement(event: Event): Element | null;
//#endregion
import { Rect, Size } from "../core/spotlight.js";
import "../core/index.js";
//#region src/dom/target.d.ts
/** Finds the element for a step's target key; returns null when it is not on the page. */
export type TargetResolver = (key: string) => Element | null;
/** The attribute the default resolver looks for: `<button data-tour="new-project">`. */
export declare const TOUR_TARGET_ATTRIBUTE = "data-tour";
/** `{ "data-tour": key }`, to spread on a target element. */
export declare function tourTarget(key: string): {
  readonly [TOUR_TARGET_ATTRIBUTE]: string;
};
/** The default resolver: `[data-tour="<key>"]` first, then the key as a CSS selector; null on the server or for an invalid selector. */
export declare const defaultTargetResolver: TargetResolver;
/** A rendered, visible element (not `display: none`, not zero-size). */
export declare function isVisibleTarget(el: Element): boolean;
/**
 * Resolves `key`, waiting up to `timeoutMs` for it to appear (a route that is
 * still loading, a panel that animates in). Resolves to null on timeout or abort.
 */
export declare function waitForTarget(key: string, resolve: TargetResolver, timeoutMs: number, signal?: AbortSignal): Promise<Element | null>;
/** The window's inner size in px; zero on the server. */
export declare function viewportSize(): Size;
/** Copies a `DOMRect` into a plain `Rect`. */
export declare function toRect(r: DOMRect): Rect;
/**
 * Calls `onChange` with the element's viewport rect whenever it moves or
 * resizes (scrolling, layout shifts, animations). One rAF loop that reads one
 * rect per frame and reports only real changes; returns the cleanup.
 */
export declare function observeRect(el: Element, onChange: (rect: Rect) => void): () => void;
/** True when the user asked the system for less motion. */
export declare function prefersReducedMotion(): boolean;
/**
 * Scrolls `el` to the middle of its scroll container when it is not fully in
 * view (margin `margin`). Smooth unless reduced motion is on. Returns whether it scrolled.
 */
export declare function revealTarget(el: Element, margin?: number): boolean;
//#endregion
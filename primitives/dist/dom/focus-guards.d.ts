//#region src/dom/focus-guards.d.ts
/** The marker attribute every focus guard carries, so other code can recognise it. */
export declare const FOCUS_GUARD_ATTRIBUTE = "data-focus-guard";
/** Visually hidden, still focusable (`display:none` would not take focus). */
export declare const FOCUS_GUARD_STYLE: {
  readonly border: "0";
  readonly clip: "rect(0 0 0 0)";
  readonly height: "1px";
  readonly margin: "-1px";
  readonly overflow: "hidden";
  readonly padding: "0";
  readonly position: "fixed";
  readonly whiteSpace: "nowrap";
  readonly width: "1px";
  readonly top: "0";
  readonly left: "0";
};
/** True when `el` is a focus guard of any region. */
export declare function isFocusGuard(el: Element | null | undefined): boolean;
/** Creates one guard in `doc`. `onFocus` runs when focus lands on it; `relatedTarget` is where focus came from. */
export declare function createFocusGuard(doc: Document, onFocus: (event: FocusEvent) => void): HTMLElement;
//#endregion
//#region src/dom/inert-outside.d.ts
/** Restores what `inertOutside` changed. Call once. */
export type UndoInert = () => void;
/** Options for `inertOutside`. */
export interface InertOutsideOptions {
  /** A selector for regions that must stay interactive, on top of `[aria-live]` (the overlay passes its persistent regions). */
  readonly keep?: string;
}
/**
 * Make every element outside `inside` inert, from `inside` up to its document's body, crossing shadow
 * roots to their hosts. Returns the undo.
 */
export declare function inertOutside(inside: Element, options?: InertOutsideOptions): UndoInert;
//#endregion
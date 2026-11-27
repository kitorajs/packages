import { ResizeEdge } from "../core/vocabulary.js";
//#region src/dom/hit.d.ts
/**
 * Elements inside a drag region that keep their own press beyond the dnd kit's
 * interactive list: tabs in a title bar switch tabs, and the windows opt-out
 * marker. Combined with `INTERACTIVE_SELECTOR` through `pressHitsInteractive`.
 */
export declare const WINDOW_INTERACTIVE_SELECTOR: string;
/** The press, classified. `focus` = inside a window but not on a grip or a drag region. */
export type PressTarget = {
  readonly kind: "move";
  readonly id: string;
  readonly handle: Element;
  readonly region: boolean;
} | {
  readonly kind: "resize";
  readonly id: string;
  readonly handle: Element;
  readonly edge: ResizeEdge;
} | {
  readonly kind: "focus";
  readonly id: string;
};
/**
 * Classifies a press whose composed path is `path` (innermost first). `windows`
 * maps the mounted window elements to their ids; the first one on the path owns
 * the press, so a window nested in another window's content is its own.
 * `anywhere` = the move modifier is held (W3): any press in the window moves it,
 * except on a grip.
 */
export declare function resolvePress(path: readonly Element[], windows: ReadonlyMap<Element, string>, anywhere: boolean): PressTarget | null;
//#endregion
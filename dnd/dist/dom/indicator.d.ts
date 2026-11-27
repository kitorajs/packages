import { Axis, Direction, DropPosition } from "../core/vocabulary.js";
import { Rect } from "../core/geometry.js";
//#region src/dom/indicator.d.ts
/** How an indicator was placed: the closed set, for demos and tests. */
export declare const INDICATOR_METHODS: readonly ["anchor", "measured"];
/** How an indicator was placed: one of `INDICATOR_METHODS`. */
export type IndicatorMethod = (typeof INDICATOR_METHODS)[number];
/** Line thickness in px; the line is centred on the edge. */
export declare const INDICATOR_THICKNESS = 2;
/** True when CSS Anchor Positioning is available (feature detection, D132). */
export declare function supportsAnchorPositioning(): boolean;
/** Where the indicator should be: a target, how the drop relates to it, and the target's list geometry. */
export interface IndicatorTarget {
  readonly el: Element;
  readonly rect: Rect;
  readonly position: DropPosition;
  readonly axis: Axis;
  readonly direction: Direction;
}
/** The drop indicator; `show` and `hide` are cheap enough to call on every published drag state. */
export interface DropIndicatorHandle {
  readonly element: HTMLElement;
  /** The path in use for this indicator's lifetime. */
  readonly method: IndicatorMethod;
  show(target: IndicatorTarget): void;
  hide(): void;
  destroy(): void;
}
/** `createDropIndicator` options. */
export interface DropIndicatorOptions {
  /** False forces the measured fallback, for comparison demos and tests. */
  readonly anchor?: boolean;
  readonly doc?: Document;
}
/** The line's box for the measured path: the target edge for `before` / `after` (mirrored under RTL on x), the whole box for `inside`. */
export declare function indicatorBox(rect: Rect, position: DropPosition, axis: Axis, direction: Direction): Rect;
/** Creates the (hidden) indicator; see the file header. */
export declare function createDropIndicator(options?: DropIndicatorOptions): DropIndicatorHandle;
//#endregion
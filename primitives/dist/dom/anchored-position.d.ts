import { PlacementRect } from "../core/placement-geometry.js";
import { AdaptiveOrigin, AnchoredPositionOptions, AnchoredPositionResult } from "../core/position.js";
import { AnchorTarget } from "./auto-update.js";
//#region src/dom/anchored-position.d.ts
/** The CSS `position` the popup is placed with: `absolute` against its offset parent, or `fixed` against the viewport. */
export type PositionStrategy = "absolute" | "fixed";
/** Where the popup may not leave: its clipping ancestors (default), one element's box, several, or a rectangle in viewport pixels. */
export type CollisionBoundary = "clipping-ancestors" | Element | readonly Element[] | PlacementRect;
/** Options for `measureAnchored`: the core placement options, with the boxes and boundaries read from the DOM instead of passed in. */
export interface AnchoredDomOptions extends Omit<AnchoredPositionOptions, "anchor" | "floating" | "boundary" | "shiftBoundary" | "referenceBoundary" | "arrow" | "floatingClientInset" | "devicePixelRatio" | "anchorHasNoBox" | "measureFloating" | "rtl" | "adaptiveOrigin"> {
  /**
   * Base UI's `adaptiveOrigin`: write a popup on the `left` or `top` side from its far edge (`right` / `bottom`), so a popup whose size
   * transitions (its content morphing between two triggers) grows toward its anchor. Applied only to a popup that has a CSS transition;
   * without one the coordinates stay `left` / `top`. @default false
   */
  readonly adaptiveOrigin?: boolean;
  /** `absolute` (default) or `fixed`. */
  readonly strategy?: PositionStrategy;
  /** Default `clipping-ancestors`. */
  readonly boundary?: CollisionBoundary;
  /** Right-to-left line direction; default: the popup's computed `direction`. */
  readonly rtl?: boolean;
  /** The arrow element inside the popup, if there is one; its size is measured. */
  readonly arrow?: Element | null;
}
/** A measured position: the maths' result plus how the popup was placed. */
export interface AnchoredDomResult extends AnchoredPositionResult {
  readonly strategy: PositionStrategy;
  readonly devicePixelRatio: number;
}
/**
 * Measures `anchor` and `floating` and computes where the popup goes. Writes `--available-width` and
 * `--available-height` on the popup while it does (a popup styled `max-height: var(--available-height)` is laid out again
 * and measured at the size it will have); the caller applies the result with `anchoredStyle`,
 * `writeAnchoredVariables` and `writeAnchoredAttributes`.
 */
export declare function measureAnchored(anchor: AnchorTarget, floating: HTMLElement, options?: AnchoredDomOptions): AnchoredDomResult;
/** The inline style that puts the popup where `measureAnchored` said (`translate`, so a move never relayouts; with `adaptiveOrigin`, `left` / `right` and `top` / `bottom` instead). */
export interface AnchoredStyle {
  readonly position: PositionStrategy;
  readonly left?: number;
  readonly right?: number;
  readonly top?: number;
  readonly bottom?: number;
  readonly transform?: string;
  readonly willChange?: "transform";
}
/** The inline style that puts the popup where `measureAnchored` placed it: a `translate` from 0,0, or `left`/`top` from the far edge when `adaptive`. */
export declare function anchoredStyle(result: Pick<AnchoredDomResult, "x" | "y" | "strategy" | "devicePixelRatio"> & {
  readonly origin?: AdaptiveOrigin;
}, adaptive?: boolean): AnchoredStyle;
/** The CSS variables a popup's styles read: the room it has, the anchor's size and the origin its scale animations grow from. */
export declare function writeAnchoredVariables(floating: HTMLElement, result: Pick<AnchoredPositionResult, "availableWidth" | "availableHeight" | "anchorWidth" | "anchorHeight" | "transformOrigin">): void;
/** The state attributes of a positioner, as plain attributes (React callers spread `anchoredAttributes` instead). */
export declare function anchoredAttributes(result: Pick<AnchoredPositionResult, "dataSide" | "align" | "anchorHidden">): {
  readonly "data-side": string;
  readonly "data-align": string;
  readonly "data-anchor-hidden"?: "";
};
/** Writes `anchoredAttributes` onto an element, removing `data-anchor-hidden` when the anchor is visible again. */
export declare function writeAnchoredAttributes(floating: HTMLElement, result: Pick<AnchoredPositionResult, "dataSide" | "align" | "anchorHidden">): void;
//#endregion
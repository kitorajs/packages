import { AnchoredAlign, AnchoredSide } from "../core/placement-geometry.js";
//#region src/dom/positioner.d.ts
/** Physical side of the anchor the popup sits on (the same four sides as `AnchoredSide`). */
export type PositionerSide = AnchoredSide;
/** Alignment along the anchor's edge (the same three as `AnchoredAlign`). */
export type PositionerAlign = AnchoredAlign;
/** Where an engine places the popup: the side, the alignment and the gap. */
export interface PositionerPlacement {
  /** The side of the anchor the popup sits on. */
  readonly side: PositionerSide;
  /** The alignment along the anchor's edge. */
  readonly align: PositionerAlign;
  /** Gap between anchor and popup in px. */
  readonly sideOffset: number;
}
/** Popover default: below, centred, a 4px gap (the `@/components/ui/popover` look). */
export declare const DEFAULT_PLACEMENT: PositionerPlacement;
/**
 * The inline style an engine layers over the popup's positioner element. It names only the properties an
 * engine writes, with value types React's `CSSProperties` also accepts, so a result spreads straight into a
 * `style` prop without this layer importing React.
 */
export interface FloatingStyle {
  readonly position?: "fixed" | "absolute";
  readonly top?: number | "auto";
  readonly left?: number | "auto";
  readonly right?: number | "auto";
  readonly bottom?: number | "auto";
  readonly transform?: string;
  readonly zIndex?: number;
  readonly marginTop?: number;
  readonly marginBottom?: number;
  readonly marginLeft?: number;
  readonly marginRight?: number;
}
/** Undoes what an engine set up (listeners, CSS properties). */
export type Cleanup = () => void;
/** A positioning engine: places a popup's positioner element against its anchor, in place of the default Floating UI placement. */
export interface Positioner {
  /** For `data-overlay-positioner` and devtools. */
  readonly name: string;
  /** False when this engine cannot run here (no browser support); the surface then uses `floatingUiPositioner`. */
  supports(): boolean;
  /** Style layered over Base UI's positioner element; null keeps Base UI's Floating UI placement. */
  floatingStyle(placement: PositionerPlacement): FloatingStyle | null;
  /**
   * Starts keeping `floating` (Base UI's positioner element) placed against
   * `anchor`, and reports whether the anchor is out of view (O38) through
   * `onAnchorHidden` whenever that changes. Returns the cleanup, which must
   * undo every mutation it made to `anchor`.
   */
  position(anchor: Element, floating: HTMLElement, placement: PositionerPlacement, onAnchorHidden: (hidden: boolean) => void): Cleanup;
}
/** The state attribute on a positioner while its anchor is clipped away (Base UI writes it from Floating UI's `hide`; `useAnchored` writes it from `computeAnchoredPosition`). */
export declare const ANCHOR_HIDDEN_ATTRIBUTE = "data-anchor-hidden";
/**
 * The default engine: Base UI's Positioner (Floating UI inside) does the
 * placement; this only relays its `data-anchor-hidden` state.
 */
export declare const floatingUiPositioner: Positioner;
/** True when the browser implements the parts of CSS anchor positioning this engine relies on. */
export declare function supportsCssAnchorPositioning(): boolean;
/**
 * EXPERIMENTAL engine (D4): CSS anchor positioning. The browser places the
 * popup (`position-area`), flips it when it does not fit
 * (`position-try-fallbacks`) and follows the anchor every frame with no
 * script, which is the whole appeal for moving anchors (O36). Hidden-anchor
 * detection uses an IntersectionObserver on the anchor, so `whenAnchorHidden`
 * behaves as with the default engine. Limits: no shift-into-view on the
 * alignment axis (only flips), and an anchor inside a different containing
 * block than the popup is invisible to CSS; that is why it is opt-in.
 */
export declare const cssAnchorPositioner: Positioner;
/** The engine a surface actually runs: the requested one when the browser supports it, else the default. */
export declare function effectivePositioner(requested: Positioner): Positioner;
//#endregion
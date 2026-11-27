//#region src/core/placement.d.ts
/** Where the popup goes relative to its anchor. */
export declare const POPUP_PLACEMENTS: readonly ["bottom-start", "bottom-end", "right-start", "top-start"];
/** One of `POPUP_PLACEMENTS`: where the small placer puts a popup relative to its anchor. */
export type PopupPlacement = (typeof POPUP_PLACEMENTS)[number];
/** A point anchor (a context menu at the pointer). */
export interface PopupPoint {
  readonly x: number;
  readonly y: number;
}
/** The anchor's box in viewport pixels (the fields of a `DOMRect` the maths reads). */
export interface AnchorRect {
  readonly top: number;
  readonly left: number;
  readonly right: number;
  readonly bottom: number;
  readonly width: number;
}
/** The answer of a positioner: the popup's fixed top-left and the height it may grow to. */
export interface PlacedPopup {
  readonly top: number;
  readonly left: number;
  readonly maxHeight: number;
}
/** What a positioner is asked: the anchor, the popup's natural size, the viewport and the wanted placement. */
export interface PlacementRequest {
  readonly anchor: AnchorRect;
  readonly width: number;
  readonly height: number;
  readonly viewportWidth: number;
  readonly viewportHeight: number;
  readonly placement: PopupPlacement;
}
/** The placement seam: our default is `placePopup`; any function of this shape replaces it. */
export type PopupPositioner = (request: PlacementRequest) => PlacedPopup;
/** The default positioner: flips above when there is no room below, clamps to the viewport edges, and opens submenus to the right (or left when that does not fit). */
export declare const placePopup: PopupPositioner;
//#endregion
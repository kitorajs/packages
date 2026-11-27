import { Placement, Positioner } from "@kitora/overlay";
//#region src/react/popup-positioner.d.ts
interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
/** Top-left corner of a `floating` box of `size` placed against `anchor` (pure, for tests). */
export declare function placePopup(anchor: Box, size: {
  readonly width: number;
  readonly height: number;
}, placement: Placement): {
  readonly x: number;
  readonly y: number;
};
/** True when the point `anchor` marks is outside the map's visible box. */
export declare function anchorOutside(anchor: Box, map: Box): boolean;
/** Follows a map marker every frame; see the file header. */
export declare const mapPopupPositioner: Positioner;
//#endregion
export {};
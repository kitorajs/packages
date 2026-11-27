import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PartProps } from "../componentProps.js";
import "./root.js";
import "react";
//#region src/react/popup/arrow.d.ts
export interface ArrowState {
  /** Whether the popup is open. */
  open: boolean;
  /** The side of the anchor the popup sits on (`data-side`). */
  side: AnchoredSideRequest;
  /** The popup's alignment along that side (`data-align`). */
  align: AnchoredAlign;
  /** Whether the arrow cannot point at the anchor's center because the popup was shifted (`data-uncentered`). */
  uncentered: boolean;
}
export type ArrowProps = PartProps<"div", ArrowState>;
//#endregion
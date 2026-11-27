import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import "./root.js";
import "react";
//#region src/react/popup/backdrop.d.ts
export interface PopupBackdropState {
  /** Whether the popup is open. */
  open: boolean;
  /** The transition status: `starting` on the first frame of an enter, `ending` while leaving. */
  transitionStatus: TransitionStatus;
}
export type PopupBackdropProps = PartProps<"div", PopupBackdropState>;
//#endregion
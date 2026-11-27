import { Insets } from "../core/geometry.js";
import { AttachDesktopOptions } from "../dom/desktop.js";
import "../dom/index.js";
import { ComponentPropsWithoutRef } from "react";
//#region src/react/desktop.d.ts
/** `<Desktop>` props: a div's, plus the binding's options (read once, at attach). */
export interface DesktopProps extends ComponentPropsWithoutRef<"div"> {
  /** Options for the dom binding (gesture thresholds, insets, snap zones). Read once, when the desktop attaches. */
  readonly attach?: AttachDesktopOptions;
  /**
   * Reserved space (W48): a taskbar or dock over the desktop's edge. Unlike `attach.insets` (read once),
   * this follows the prop, so switching a dock on or off re-fits maximised and snapped windows at once.
   */
  readonly insets?: Insets;
}
/** The desktop element. Give it a size; it is the positioning context of every window in it. */
export declare function Desktop({ attach, insets, children, style, ...rest }: DesktopProps): import("react/jsx-runtime").JSX.Element;
/** Marks the scrim behind an app-modal window, for the stylesheet and tests. */
export declare const MODAL_SCRIM_ATTR = "data-window-modal-scrim";
//#endregion
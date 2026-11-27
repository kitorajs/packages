import { OverlayResult } from "../core/result.js";
import "../core/index.js";
import { SlotElementProps } from "../react/slot.js";
import "../react/index.js";
import { PopoverProps } from "./anchored/popover.js";
import "./anchored/index.js";
import { ConfirmBodyProps } from "./confirm.js";
import { ReactElement, ReactNode } from "react";
//#region src/ui/popconfirm.d.ts
export interface PopconfirmBodyProps extends Omit<ConfirmBodyProps, "title"> {
  /** Leading glyph beside the description (a warning icon on a destructive confirm). Decorative: hidden from assistive tech. */
  readonly icon?: ReactNode;
}
export interface PopconfirmProps extends PopconfirmBodyProps, Pick<PopoverProps<boolean>, "side" | "align" | "sideOffset" | "open" | "defaultOpen" | "onOpenChange" | "name" | "className" | "positioner" | "whenAnchorHidden"> {
  /** The button that asks; it opens the confirm, anchors it and gets focus back when it closes. */
  readonly trigger: ReactElement<SlotElementProps>;
  /** The question; it names the popup. */
  readonly title: ReactNode;
  /** Called once the user confirmed (after `action`, if any, succeeded). */
  readonly onConfirm?: () => void;
  /** Called when it closes any other way (Cancel, Escape, a press outside, a programmatic close). */
  readonly onCancel?: () => void;
  /** Called once when the confirm closes, with its result: `true` on confirm, else the close reason. */
  readonly onResult?: (result: OverlayResult<boolean>) => void;
}
/** See the file header. */
export declare function Popconfirm({ trigger, title, description, destructive, confirmLabel, cancelLabel, action, requireText, icon, onConfirm, onCancel, onResult, className, side, ...popover }: PopconfirmProps): import("react/jsx-runtime").JSX.Element;
//#endregion
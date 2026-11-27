import { PanelTransition } from "../core/disclosure.js";
import { Orientation, PartProps } from "./componentProps.js";
import { ChangeEventDetails } from "./eventDetails.js";
import { NativeButtonProps } from "./buttonProps.js";
import { CollapsibleRootContextValue, CollapsibleState } from "./collapsible.js";
import * as React from "react";
//#region src/react/accordion.d.ts
type AccordionChangeReason = "trigger-press" | "none";
/** The change details an accordion reports. Its own name: the namespace member `ChangeEventDetails` re-exports it, which a declaration bundler would otherwise emit as a type that refers to itself. */
export type AccordionChangeEventDetails = ChangeEventDetails<AccordionChangeReason>;
type AccordionValue<Value = any> = Value[];
/** The accordion root's state. */
export interface AccordionRootState<Value = any> {
  value: AccordionValue<Value>;
  disabled: boolean;
  orientation: Orientation;
}
/** An item's state: the root's plus its place and whether it is open. */
export interface AccordionItemState extends AccordionRootState {
  index: number;
  open: boolean;
}
export interface AccordionRootProps<Value = any> extends PartProps<"div", AccordionRootState<Value>> {
  /** The controlled open values. */
  value?: AccordionValue<Value> | undefined;
  /** The open values to start with. */
  defaultValue?: AccordionValue<Value> | undefined;
  /** Block every item. @default false */
  disabled?: boolean | undefined;
  /** Keep closed panels in the DOM with `hidden="until-found"`. */
  hiddenUntilFound?: boolean | undefined;
  /** Keep closed panels in the DOM (hidden). */
  keepMounted?: boolean | undefined;
  /** Wrap focus from the last header to the first with the arrow keys. @default true */
  loopFocus?: boolean | undefined;
  /** Called when an item opens or closes, with the new open values and the change details (`details.cancel()` vetoes). */
  onValueChange?: ((value: AccordionValue<Value>, details: ChangeEventDetails<AccordionChangeReason>) => void) | undefined;
  /** Allow several items open at once. @default false */
  multiple?: boolean | undefined;
  /** Which arrow keys move between headers. @default "vertical" */
  orientation?: Orientation | undefined;
}
/** The group of items; owns which are open. */
export declare const AccordionRoot: {
  <Value = any>(props: AccordionRootProps<Value> & {
    ref?: React.Ref<HTMLDivElement> | undefined;
  }): React.JSX.Element;
  displayName?: string;
};
export declare namespace AccordionRoot {
  type Value<TValue = any> = AccordionValue<TValue>;
  type State<TValue = any> = AccordionRootState<TValue>;
  type Props<TValue = any> = AccordionRootProps<TValue>;
  type ChangeEventReason = AccordionChangeReason;
  type ChangeEventDetails = AccordionChangeEventDetails;
}
export interface AccordionItemProps extends PartProps<"div", AccordionItemState> {
  /** Block this item. @default false */
  disabled?: boolean | undefined;
  /** The value that identifies this item in the root's `value` (a generated id when omitted). */
  value?: any;
  /** Called when this item opens or closes, with the new open state and the change details. */
  onOpenChange?: ((open: boolean, details: ChangeEventDetails<AccordionChangeReason>) => void) | undefined;
}
/** One header and its panel. */
export declare const AccordionItem: React.ForwardRefExoticComponent<Omit<AccordionItemProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace AccordionItem {
  type State = AccordionItemState;
  type Props = AccordionItemProps;
  type ChangeEventReason = AccordionChangeReason;
  type ChangeEventDetails = AccordionChangeEventDetails;
}
export interface AccordionHeaderProps extends PartProps<"h3", AccordionItemState> {}
/** The heading that holds an item's trigger (an `<h3>`; change the level with `render`). */
export declare const AccordionHeader: React.ForwardRefExoticComponent<Omit<AccordionHeaderProps, "ref"> & React.RefAttributes<HTMLHeadingElement>>;
export declare namespace AccordionHeader {
  type State = AccordionItemState;
  type Props = AccordionHeaderProps;
}
export interface AccordionTriggerProps extends NativeButtonProps, PartProps<"button", AccordionItemState> {}
/** The button in a header that opens and closes its item, and moves focus between headers. */
export declare const AccordionTrigger: React.ForwardRefExoticComponent<Omit<AccordionTriggerProps, "ref"> & React.RefAttributes<HTMLElement>>;
export declare namespace AccordionTrigger {
  type State = AccordionItemState;
  type Props = AccordionTriggerProps;
}
/** A panel's state: the item's plus the transition frame. */
export interface AccordionPanelState extends AccordionItemState {
  transitionStatus: PanelTransition;
}
export interface AccordionPanelProps extends PartProps<"div", AccordionPanelState>, Pick<AccordionRootProps, "hiddenUntilFound" | "keepMounted"> {}
/** The content of an item. Animate it with `--accordion-panel-height` and `data-open` / `data-closed`, or transition `height` between the `data-starting-style` / `data-ending-style` frames. */
export declare const AccordionPanel: React.ForwardRefExoticComponent<Omit<AccordionPanelProps, "ref"> & React.RefAttributes<HTMLDivElement>>;
export declare namespace AccordionPanel {
  type State = AccordionPanelState;
  type Props = AccordionPanelProps;
}
//#endregion
export {};
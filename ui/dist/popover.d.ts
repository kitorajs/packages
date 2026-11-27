import { PositionerPassthrough } from "./utils.js";
import { Popover as Popover$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/popover.d.ts
/** The root of a popover: holds the open state and connects the trigger and the content; `Popover.Root` from @kitora/primitives. */
declare function Popover<Payload = unknown>({ ...props }: Popover$1.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** The element that opens and closes the popover; `asChild` renders your own element as the trigger. */
declare function PopoverTrigger<Payload = unknown>({ asChild, children, ...props }: Popover$1.Trigger.Props<Payload> & {
  /** Whether to render the child element as the trigger, with the trigger's props merged onto it. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the popover. */
declare function PopoverBackdrop({ className, ...props }: Popover$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** A button that closes the popover ("Done", "Cancel", an icon). `asChild` renders the child element as the button, merged onto. */
declare function PopoverClose({ asChild, children, ...props }: Popover$1.Close.Props & {
  /** Whether to render the child element as the button, with the button's props merged onto it. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** An arrow on the popover pointing at its trigger (`arrow` on `PopoverContent` adds it): the dropdown menu's arrow, `POPUP_ARROW_CLASS`. */
declare function PopoverArrow({ className, ...props }: Popover$1.Arrow.Props): import("react/jsx-runtime").JSX.Element;
/** The content of a popover opened by several triggers: it animates between them (`morph` on `PopoverContent` adds it). */
declare function PopoverViewport({ className, ...props }: Popover$1.Viewport.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The popover panel: portal, positioner and popup in one, with the popover look, a slide-and-fade on open and close, and the
 * optional backdrop, arrow and morph between triggers. Takes the Positioner's placement and collision options as its own props.
 */
declare function PopoverContent({ className, align, alignOffset, side, sideOffset, anchor, backdrop, arrow, morph, container, children, ...rest }: Popover$1.Popup.Props & Pick<Popover$1.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "anchor"> & PositionerPassthrough<Popover$1.Positioner.Props> & Pick<Popover$1.Portal.Props, "container"> & {
  /** Draw an overlay behind the popover. @default false */
  backdrop?: boolean;
  /** Draw an arrow pointing at the trigger (the dropdown menu's arrow). @default false */
  arrow?: boolean;
  /** One popover opened by several triggers (`handle` and `payload`): animate the move and the content change between them. @default false */
  morph?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A column for the title and description at the top of the content. */
declare function PopoverHeader({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The popover's heading, in medium weight; it names the popup. */
declare function PopoverTitle({ className, ...props }: Popover$1.Title.Props): import("react/jsx-runtime").JSX.Element;
/** Muted text under the title; it describes the popup. */
declare function PopoverDescription({ className, ...props }: Popover$1.Description.Props): import("react/jsx-runtime").JSX.Element;
/** Connects a `Popover` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
declare const createPopoverHandle: typeof Popover$1.createHandle;
/** What `createPopoverHandle` returns: pass it as `handle` to the root and to each detached trigger. */
type PopoverHandle<Payload = unknown> = Popover$1.Handle<Payload>;
//#endregion
export { Popover, PopoverArrow, PopoverBackdrop, PopoverClose, PopoverContent, PopoverDescription, type PopoverHandle, PopoverHeader, PopoverTitle, PopoverTrigger, PopoverViewport, createPopoverHandle };
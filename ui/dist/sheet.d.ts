import { Dialog } from "@kitora/primitives/react";
import * as React from "react";
//#region src/sheet.d.ts
type SheetPhysicalSide = "top" | "right" | "bottom" | "left";
type SheetSide = SheetPhysicalSide | "start" | "end";
/** The widths of a side panel above today's (`sm`, the base string's `sm:max-w-sm`), added only when asked for. Top and bottom sheets span the width. */
declare const SHEET_SIZE_CLASS: {
  readonly sm: "";
  readonly md: "data-[side=left]:sm:max-w-[480px] data-[side=right]:sm:max-w-[480px]";
  readonly lg: "data-[side=left]:sm:max-w-[560px] data-[side=right]:sm:max-w-[560px]";
  readonly xl: "data-[side=left]:sm:max-w-[720px] data-[side=right]:sm:max-w-[720px]";
  readonly full: "data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-none data-[side=right]:sm:max-w-none";
};
type SheetSize = keyof typeof SHEET_SIZE_CLASS;
/** The root of a sheet, a dialog that slides in from an edge: holds the open state; `Dialog.Root` from @kitora/primitives. */
declare function Sheet({ ...props }: Dialog.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The element that opens the sheet; `asChild` renders your own element as the trigger. */
declare function SheetTrigger({ asChild, children, ...props }: Dialog.Trigger.Props & {
  /** Whether to render the child element as the trigger, with the trigger's props merged onto it. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A button that closes the sheet ("Cancel", "Done"); `asChild` renders your own element as the button. */
declare function SheetClose({ asChild, children, ...props }: Dialog.Close.Props & {
  /** Whether to render the child element as the button, with the button's props merged onto it. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Moves the sheet into a portal (`document.body`, or `container`); `SheetContent` draws one for you. */
declare function SheetPortal({ ...props }: Dialog.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** The layer behind the sheet that blocks the page (transparent unless a design language dims it); `SheetContent` draws one for you. */
declare function SheetOverlay({ className, ...props }: Dialog.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The sheet panel: portal, overlay and popup in one, sliding in from `side` (a physical side, or `start` / `end` by the reading
 * direction), as wide as `size`, with a close button in the corner unless `showCloseButton={false}`.
 */
declare function SheetContent({ className, children, side, size, showCloseButton, closeLabel, container, ...props }: Dialog.Popup.Props & Pick<Dialog.Portal.Props, "container"> & {
  /** The edge the sheet comes from: a physical side, or `start` / `end` by the reading direction. @default "right" */
  side?: SheetSide;
  /** A side panel's width from the `sm` breakpoint up: `sm` today's, `md` 480px, `lg` 560px, `xl` 720px, `full` the whole viewport. @default "sm" */
  size?: SheetSize;
  /** Whether to draw a close button in the top end corner. @default true */
  showCloseButton?: boolean;
  /** The close button's accessible name (screen readers only). @default "Close" */
  closeLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A padded column for the title and description at the top of the sheet. */
declare function SheetHeader({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The scrolling middle of a sheet, between `SheetHeader` and `SheetFooter`: it takes the room left and scrolls, so both stay in view. */
declare function SheetBody({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** A padded column pushed to the bottom of the sheet, for its actions. */
declare function SheetFooter({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The sheet's heading; it names the dialog. */
declare function SheetTitle({ className, ...props }: Dialog.Title.Props): import("react/jsx-runtime").JSX.Element;
/** Muted text under the title; it describes the dialog. */
declare function SheetDescription({ className, ...props }: Dialog.Description.Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetOverlay, SheetPortal, SheetTitle, SheetTrigger };
import { Dialog as Dialog$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/dialog.d.ts
/** The widths above today's (`sm`, the base string's `sm:max-w-sm`): added only when asked for, so the default class string is unchanged. */
declare const DIALOG_SIZE_CLASS: {
  readonly sm: "";
  readonly md: "sm:max-w-[480px]";
  readonly lg: "sm:max-w-[640px]";
  readonly xl: "sm:max-w-[880px]";
  readonly full: "sm:max-w-[calc(100%-2rem)]";
};
type DialogSize = keyof typeof DIALOG_SIZE_CLASS;
/** A modal window over the page; `Dialog.Root` from @kitora/primitives. */
declare function Dialog<Payload = unknown>({ ...props }: Dialog$1.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** The control that opens the dialog; takes `asChild` as well as `render`. */
declare function DialogTrigger<Payload = unknown>({ asChild, children, ...props }: Dialog$1.Trigger.Props<Payload> & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Moves the dialog's backdrop and panel to the end of the document (or into `container`). */
declare function DialogPortal({ ...props }: Dialog$1.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** A control that closes the dialog; takes `asChild` as well as `render`. */
declare function DialogClose({ asChild, children, ...props }: Dialog$1.Close.Props & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The dimmed backdrop behind the dialog, fading in and out. */
declare function DialogOverlay({ className, ...props }: Dialog$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** The dialog's panel, portalled and centred over a backdrop, with a × close button and a choice of widths. */
declare function DialogContent({ className, children, showCloseButton, closeLabel, size, container, ...props }: Dialog$1.Popup.Props & Pick<Dialog$1.Portal.Props, "container"> & {
  /** Whether to draw the × close button in the panel's top end corner. @default true */
  showCloseButton?: boolean;
  /** The close button's accessible name (screen readers only). @default "Close" */
  closeLabel?: string;
  /** The dialog's width from the `sm` breakpoint up: `sm` today's, then `md` 480px, `lg` 640px, `xl` 880px, `full` the viewport. @default "sm" */
  size?: DialogSize;
}): import("react/jsx-runtime").JSX.Element;
/** The top of the dialog's panel: the title and description, stacked. */
declare function DialogHeader({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/**
 * The scrolling middle of a long dialog, between `DialogHeader` and `DialogFooter`: while the dialog holds one it is capped at the viewport
 * and only this scrolls. It runs to the dialog's edges (the padding moves inside) so its scrollbar sits at the edge, not in the content.
 */
declare function DialogBody({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The band at the bottom of the dialog's panel holding its actions, optionally with a close button. */
declare function DialogFooter({ className, showCloseButton, closeLabel, children, ...props }: React.ComponentProps<"div"> & {
  /** Whether to add an outline "Close" button after the footer's children. @default false */
  showCloseButton?: boolean;
  /** The text of the close button `showCloseButton` adds. @default "Close" */
  closeLabel?: React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The dialog's heading; names the dialog for assistive tech. */
declare function DialogTitle({ className, ...props }: Dialog$1.Title.Props): import("react/jsx-runtime").JSX.Element;
/** The dialog's supporting text; describes the dialog for assistive tech. */
declare function DialogDescription({ className, ...props }: Dialog$1.Description.Props): import("react/jsx-runtime").JSX.Element;
/** Connects a `Dialog` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
declare const createDialogHandle: typeof Dialog$1.createHandle;
/** A handle made by `createDialogHandle`, passed as `handle` to the dialog and its detached triggers. */
type DialogHandle<Payload = unknown> = Dialog$1.Handle<Payload>;
//#endregion
export { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, type DialogHandle, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger, createDialogHandle };
import { Button } from "./button.js";
import { AlertDialog as AlertDialog$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/alert-dialog.d.ts
/** A modal dialog that asks the user to confirm or cancel; `AlertDialog.Root` from @kitora/primitives. */
declare function AlertDialog<Payload = unknown>({ ...props }: AlertDialog$1.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** The control that opens the alert dialog; takes `asChild` as well as `render`. */
declare function AlertDialogTrigger<Payload = unknown>({ asChild, children, ...props }: AlertDialog$1.Trigger.Props<Payload> & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Moves the alert dialog's backdrop and panel to the end of the document (or into `container`). */
declare function AlertDialogPortal({ ...props }: AlertDialog$1.Portal.Props): import("react/jsx-runtime").JSX.Element;
/** The dimmed backdrop behind the alert dialog, fading in and out. */
declare function AlertDialogOverlay({ className, ...props }: AlertDialog$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The alert dialog. It opens with focus on its `AlertDialogCancel` when it has one (WAI-ARIA APG alertdialog: the least destructive action
 * takes focus, so an Enter pressed out of habit cancels instead of deleting); without one, the primitives' default (the first tab stop, or
 * the popup itself after a touch). `initialFocus` overrides it as on the primitive (`false`, `true`, a ref or a function).
 */
declare function AlertDialogContent({ className, size, container, initialFocus, ref, ...props }: AlertDialog$1.Popup.Props & Pick<AlertDialog$1.Portal.Props, "container"> & {
  /** The panel's width: `sm` is narrower and lays the footer's buttons out in two equal columns. @default "default" */
  size?: "default" | "sm";
  ref?: React.Ref<HTMLDivElement>;
}): import("react/jsx-runtime").JSX.Element;
/** The top of the alert dialog's panel: title, description and an optional `AlertDialogMedia`, centred on small screens. */
declare function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The band at the bottom of the alert dialog's panel holding the cancel and action buttons. */
declare function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** An icon tile in the alert dialog's header, beside or above the title. */
declare function AlertDialogMedia({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The alert dialog's heading; names the dialog for assistive tech. */
declare function AlertDialogTitle({ className, ...props }: React.ComponentProps<typeof AlertDialog$1.Title>): import("react/jsx-runtime").JSX.Element;
/** The alert dialog's supporting text; describes the dialog for assistive tech. */
declare function AlertDialogDescription({ className, ...props }: React.ComponentProps<typeof AlertDialog$1.Description>): import("react/jsx-runtime").JSX.Element;
/** The confirming button in the alert dialog's footer: a plain `Button`, so it does not close the dialog on its own. */
declare function AlertDialogAction({ className, ...props }: React.ComponentProps<typeof Button>): import("react/jsx-runtime").JSX.Element;
/** The button that closes the alert dialog without acting; an outline `Button`, and the part that takes focus when the dialog opens. */
declare function AlertDialogCancel({ className, variant, size, ...props }: AlertDialog$1.Close.Props & Pick<React.ComponentProps<typeof Button>, "variant" | "size">): import("react/jsx-runtime").JSX.Element;
/** Connects a `AlertDialog` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
declare const createAlertDialogHandle: typeof AlertDialog$1.createHandle;
/** A handle made by `createAlertDialogHandle`, passed as `handle` to the alert dialog and its detached triggers. */
type AlertDialogHandle<Payload = unknown> = AlertDialog$1.Handle<Payload>;
//#endregion
export { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, type AlertDialogHandle, AlertDialogHeader, AlertDialogMedia, AlertDialogOverlay, AlertDialogPortal, AlertDialogTitle, AlertDialogTrigger, createAlertDialogHandle };
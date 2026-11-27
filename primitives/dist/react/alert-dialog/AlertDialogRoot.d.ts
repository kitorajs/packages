import { PayloadChildRenderFunction } from "../popup/handle.js";
import { DialogHandle, DialogRootActions, DialogRootChangeEventDetails, DialogRootChangeEventReason } from "../dialog/DialogRoot.js";
import * as React from "react";
//#region src/react/alert-dialog/AlertDialogRoot.d.ts
/** Why the alert dialog asked to open or close (the dialog's reasons). */
export type AlertDialogRootChangeEventReason = DialogRootChangeEventReason;
/** What `onOpenChange` hears: the reason, the event, and `cancel()` / `preventUnmountOnClose()`. */
export type AlertDialogRootChangeEventDetails = DialogRootChangeEventDetails;
/** The alert dialog root's state; it has none, since the root renders no element. */
export interface AlertDialogRootState {}
/** `actionsRef` of an alert dialog root: close it, or unmount a popup kept mounted after closing. */
export type AlertDialogRootActions = DialogRootActions;
export interface AlertDialogRootProps<Payload = unknown> {
  /** Whether the dialog is open (controlled). */
  open?: boolean | undefined;
  /** Whether the dialog starts open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the dialog asks to open or close. Call `details.cancel()` to refuse. */
  onOpenChange?: ((open: boolean, details: AlertDialogRootChangeEventDetails) => void) | undefined;
  /** Called after the enter animation finished (`true`) or the exit animation finished and the popup unmounted (`false`). */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** Kitora extension: adopt this layer of the dismiss-layer model (see `Dialog.Root`). */
  layerId?: string | undefined;
  /** Kitora extension: regions that stay interactive while the modal is open (see `Dialog.Root`). */
  keepInteractive?: string | undefined;
  /** ID of the trigger the dialog is attached to: with a controlled `open`, which of several triggers it opens from. */
  triggerId?: string | null | undefined;
  /** ID of the trigger the dialog is attached to when it starts open (`defaultOpen`). */
  defaultTriggerId?: string | null | undefined;
  /** A ref to imperative actions: `close()`, and `unmount()` for a popup kept mounted with `details.preventUnmountOnClose()`. */
  actionsRef?: React.RefObject<AlertDialogRootActions | null> | undefined;
  /** A handle that lets triggers outside this Root open it (`AlertDialog.createHandle()`). */
  handle?: DialogHandle<Payload> | undefined;
  /** The content: nodes, or a function of the `payload` of the trigger the dialog is attached to. */
  children?: React.ReactNode | PayloadChildRenderFunction<Payload>;
}
/** Groups all parts of the alert dialog. Renders no element of its own. */
export declare function AlertDialogRoot<Payload = unknown>(props: AlertDialogRootProps<Payload>): React.ReactElement;
export declare namespace AlertDialogRoot {
  var displayName: string;
}
export declare namespace AlertDialogRoot {
  type State = AlertDialogRootState;
  type Props<Payload = unknown> = AlertDialogRootProps<Payload>;
  type Actions = AlertDialogRootActions;
  type ChangeEventReason = AlertDialogRootChangeEventReason;
  type ChangeEventDetails = AlertDialogRootChangeEventDetails;
}
//#endregion
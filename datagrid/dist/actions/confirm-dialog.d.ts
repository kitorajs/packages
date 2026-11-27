import * as React from "react";
//#region src/actions/confirm-dialog.d.ts
interface Props {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called when the dialog asks to open or close, with the new state. */
  onOpenChange: (open: boolean) => void;
  /**
   * The dialog's heading.
   * @default "Are you sure?"
   */
  title?: string;
  /** Body text under the heading, such as what the action will change. */
  message?: React.ReactNode;
  /**
   * Label of the confirm button.
   * @default "Confirm"
   */
  confirmLabel?: string;
  /** Whether the action is destructive: the confirm button turns red and focus starts on Cancel. */
  destructive?: boolean;
  /** Called when the user confirms; the dialog stays busy until it settles and shows an error with Retry if it throws. */
  onConfirm: () => void | Promise<void>;
}
/**
 * Reusable confirm dialog on the overlay kit's `Confirm` (an `alertdialog`:
 * no outside dismiss, focus starts on Cancel when destructive). `onConfirm`
 * runs busy — every close but the overlay's own is refused while it is in
 * flight — and a throw stays in the dialog as an inline error with Retry, so
 * callers wire async mutators without their own loading or error state.
 */
export declare function ConfirmDialog({ open, onOpenChange, title, message, confirmLabel, destructive, onConfirm }: Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};
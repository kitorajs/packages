import { ReactNode } from "react";
//#region src/fields/confirm.d.ts
/** What the dialog asks. */
export interface ConfirmRequest {
  title: ReactNode;
  body?: ReactNode;
  /** Action button text (default: the catalog's `dialog.confirm`). */
  confirmLabel?: ReactNode;
  /** Cancel button text (default: the catalog's `dialog.cancel`). */
  cancelLabel?: ReactNode;
  /** Style the action as destructive (turning a feature off, deleting). */
  destructive?: boolean;
}
/** What `useConfirm` returns: the `confirm` function to await and the `dialog` element to render. */
export interface ConfirmApi {
  /** Ask; resolves true on the action, false on any dismissal. A second call while open answers the first with false. */
  confirm: (request: ConfirmRequest) => Promise<boolean>;
  /** The dialog element; render it once. */
  dialog: ReactNode;
}
/** An async, styled confirm dialog (see the module comment). */
export declare function useConfirm(): ConfirmApi;
//#endregion
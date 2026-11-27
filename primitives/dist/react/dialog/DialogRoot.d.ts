import { DialogChangeReason } from "../../core/open-change.js";
import { ModalMode } from "../../core/dialog.js";
import { ChangeEventDetails } from "../eventDetails.js";
import { PayloadChildRenderFunction, PopupHandle } from "../popup/handle.js";
import * as React from "react";
//#region src/react/dialog/DialogRoot.d.ts
/** Why the dialog asked to open or close (a trigger press, an outside press, Escape, a close button, code). */
export type DialogRootChangeEventReason = DialogChangeReason;
/** What `onOpenChange` hears: `preventUnmountOnClose()` keeps the popup mounted after its exit animation until `actionsRef.unmount()`. */
export type DialogRootChangeEventDetails = ChangeEventDetails<DialogChangeReason> & {
  preventUnmountOnClose(): void;
};
/** `actionsRef` of a dialog Root: close it, or unmount a popup `preventUnmountOnClose()` kept mounted. */
export interface DialogRootActions {
  /** Unmounts the dialog after it closed; use with `details.preventUnmountOnClose()`. */
  unmount: () => void;
  /** Closes the dialog (reason `imperative-action`; `onOpenChange` still hears it and may cancel). */
  close: () => void;
}
/**
 * Connects a `Dialog.Root` (or `AlertDialog.Root`, `Drawer.Root`) with triggers that sit elsewhere in the tree, and opens it from code.
 * Create it with `Dialog.createHandle()`.
 */
export declare class DialogHandle<Payload = unknown> extends PopupHandle<Payload> {
  constructor();
  /** Opens the dialog and associates it with the trigger that has this id; `null` opens it with no trigger. */
  open(triggerId: string | null): void;
  /** Opens the dialog with `payload` and no trigger association. */
  openWithPayload(payload: Payload): void;
}
/** Creates a handle to connect a `Dialog.Root` with detached `Dialog.Trigger`s. */
export declare function createDialogHandle<Payload = unknown>(): DialogHandle<Payload>;
/** The dialog root's state; it has none, since the root renders no element. */
export interface DialogRootState {}
export interface DialogRootProps<Payload = unknown> {
  /** Whether the dialog is open (controlled). */
  open?: boolean | undefined;
  /** Whether the dialog starts open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /**
   * `true` (default): focus is trapped, the page scroll is locked, everything outside is inert. `false`: the page
   * stays usable and moving focus out dismisses. `"trap-focus"`: focus is trapped but the page stays scrollable and clickable.
   */
  modal?: ModalMode | undefined;
  /** Called when the dialog asks to open or close. Call `details.cancel()` to refuse. */
  onOpenChange?: ((open: boolean, details: DialogRootChangeEventDetails) => void) | undefined;
  /** Called after the enter animation finished (`true`) or the exit animation finished and the popup unmounted (`false`). */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** An outside press (and focus leaving a non-modal dialog) does not dismiss. Escape still does. @default false */
  disablePointerDismissal?: boolean | undefined;
  /**
   * Kitora extension: adopt this layer of the dismiss-layer model instead of registering a new one. An
   * overlay entry's id, so the entry and its surface are ONE layer and the stack stays the owner of which
   * gesture goes where. A layer the model does not hold yet is added as usual.
   */
  layerId?: string | undefined;
  /**
   * Kitora extension: a CSS selector for regions that stay interactive while a modal is open, on top of live
   * regions (`[aria-live]`): a persistent toast region, a host's chat widget. Everything else outside is `inert`.
   */
  keepInteractive?: string | undefined;
  /** ID of the trigger the dialog is attached to: with a controlled `open`, which of several triggers it opens from. */
  triggerId?: string | null | undefined;
  /** ID of the trigger the dialog is attached to when it starts open (`defaultOpen`). */
  defaultTriggerId?: string | null | undefined;
  /** A ref to imperative actions: `close()`, and `unmount()` for a popup kept mounted with `details.preventUnmountOnClose()`. */
  actionsRef?: React.RefObject<DialogRootActions | null> | undefined;
  /** A handle that lets triggers outside this Root open it (`Dialog.createHandle()`). */
  handle?: DialogHandle<Payload> | undefined;
  /** The content: nodes, or a function of the `payload` of the trigger the dialog is attached to. */
  children?: React.ReactNode | PayloadChildRenderFunction<Payload>;
}
/** Groups all parts of the dialog. Renders no element of its own. */
export declare function DialogRoot<Payload = unknown>(props: DialogRootProps<Payload>): React.ReactElement;
export declare namespace DialogRoot {
  var displayName: string;
}
export declare namespace DialogRoot {
  type State = DialogRootState;
  type Props<Payload = unknown> = DialogRootProps<Payload>;
  type Actions = DialogRootActions;
  type ChangeEventReason = DialogRootChangeEventReason;
  type ChangeEventDetails = DialogRootChangeEventDetails;
}
//#endregion
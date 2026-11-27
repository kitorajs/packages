import { DialogChangeReason, OpenMethod } from "../../core/open-change.js";
import { LayerBehavior, ModalMode } from "../../core/dialog.js";
import { DismissLayerHandle } from "../dismiss-layer.js";
import { Presence } from "../presence.js";
import { PopupStore } from "../popup/handle.js";
import { MutableRefObject } from "react";
//#region src/react/dialog/context.d.ts
/** The shared state of one dialog, alert dialog or drawer root, read by every part below it. */
export interface DialogContextValue {
  readonly open: boolean;
  /** Asks to change the open state: the host's `onOpenChange` hears it first and may `cancel()`; an uncontrolled root then follows. Returns false when the host cancelled. */
  readonly setOpen: (open: boolean, reason: DialogChangeReason, event?: Event, trigger?: Element) => boolean;
  readonly modal: ModalMode;
  readonly behavior: LayerBehavior;
  readonly disablePointerDismissal: boolean;
  readonly role: "dialog" | "alertdialog";
  /** This root sits inside another dialog or drawer root in the React tree. */
  readonly nested: boolean;
  readonly isDrawer: boolean;
  readonly nestedOpenDialogCount: number;
  readonly nestedOpenDrawerCount: number;
  readonly presence: Presence;
  readonly mounted: boolean;
  readonly layer: DismissLayerHandle;
  readonly popupEl: HTMLElement | null;
  readonly setPopupEl: (el: HTMLElement | null) => void;
  readonly viewportEl: HTMLElement | null;
  readonly setViewportEl: (el: HTMLElement | null) => void;
  readonly backdropRef: MutableRefObject<HTMLElement | null>;
  /** While true an outside press dismisses nothing: `Drawer.SwipeArea` sets it for the swipe that opens the drawer. */
  readonly outsidePressSuspended: MutableRefObject<boolean>;
  /** The trigger that opened it (or the last one pressed), where a dialog's regions and return focus reach for. */
  readonly triggerRef: MutableRefObject<HTMLElement | null>;
  readonly popupId: string;
  /** Selector of regions that stay interactive while a modal is open. */
  readonly keepInteractive: string | undefined;
  readonly titleId: string | undefined;
  readonly setTitleId: (id: string | undefined) => void;
  readonly descriptionId: string | undefined;
  readonly setDescriptionId: (id: string | undefined) => void;
  /** Is `node` in a body-level node that appeared after the dialog opened (one something else added: the React-tree mark covers what the content itself opens)? */
  readonly isInLaterPortal: (node: Node) => boolean;
  /** How the dialog was opened and closed, for the default initial focus and a `finalFocus` function. */
  readonly openMethod: MutableRefObject<OpenMethod | "">;
  readonly closeMethod: MutableRefObject<OpenMethod | "">;
  /** Parent hooks: a nested root reports its open state here. */
  readonly onNestedOpen: (dialogs: number, drawers: number) => void;
  readonly onNestedClose: () => void;
  /** The store holding the registry of triggers, the active one and the payload: the handle's, or this Root's own. */
  readonly store: PopupStore;
  /** The id of the trigger the dialog is attached to (the controlled `triggerId`, the one that opened it, or the only one); null when none. */
  readonly triggerId: string | null;
  /** The payload of that trigger, or the one `handle.openWithPayload()` gave. */
  readonly payload: unknown;
}
/** The root context, or throws with the part's name when used outside a root. */
export declare function useDialogRootContext(part: string): DialogContextValue;
//#endregion
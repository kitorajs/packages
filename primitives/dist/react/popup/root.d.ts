import { ComboboxCoreChangeReason, MenuChangeReason, NavigationMenuChangeReason, PopupChangeReason, SelectCoreChangeReason } from "../../core/open-change.js";
import "../presence.js";
import { ChangeEventDetails } from "../eventDetails.js";
import "./handle.js";
import { MutableRefObject, ReactNode, RefObject } from "react";
//#region src/react/popup/root.d.ts
/** Every reason a popup root carries: a family emits its own subset (a menu adds `item-press`, `list-navigation`, …). */
export type PopupRootReason = PopupChangeReason | MenuChangeReason | SelectCoreChangeReason | NavigationMenuChangeReason | ComboboxCoreChangeReason;
/**
 * What a popup's `onOpenChange` hears: the shared change details with the open-change reasons, plus `preventUnmountOnClose()`: call it
 * while closing and the popup stays mounted at its exit style after the animation, until `actionsRef.unmount()` is called (for an exit
 * animation an external library runs).
 */
export type PopupChangeEventDetails<R extends string = PopupRootReason> = ChangeEventDetails<R> & {
  preventUnmountOnClose(): void;
};
/** `actionsRef` of a popup Root (Base UI's `Popover.Root` and the like): close it, or unmount a popup `preventUnmountOnClose()` kept mounted. */
export interface PopupRootActions {
  /** Unmounts the popup after it closed; use with `details.preventUnmountOnClose()`. */
  unmount: () => void;
  /** Closes the popup (reason `imperative-action`; `onOpenChange` still hears it and may cancel). */
  close: () => void;
}
//#endregion
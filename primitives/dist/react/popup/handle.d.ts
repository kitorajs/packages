import { PopupHandleStore } from "../../core/popup-handle.js";
import "../../index.js";
import * as React from "react";
//#region src/react/popup/handle.d.ts
/** Which popup a handle belongs to: a handle given to another family's Root or Trigger is a mistake worth a clear error. */
export type PopupHandleKind = "popover" | "tooltip" | "preview-card" | "menu" | "dialog" | "select" | "navigation-menu" | "combobox";
/** The store type every handle holds: triggers are DOM elements; what a Root publishes as its host is the family's own business. */
export type PopupStore<Payload = unknown> = PopupHandleStore<Payload, HTMLElement, unknown>;
export declare class PopupHandle<Payload = unknown> {
  /** Internal store holding the popup's shared state. */
  readonly store: PopupStore<Payload>;
  readonly kind: PopupHandleKind;
  constructor(kind: PopupHandleKind);
  /**
   * Opens the popup and associates it with the trigger that has the given id (a Trigger rendered with this handle). Call it from an event
   * handler or an effect, not while rendering. Throws when no trigger has that id.
   */
  open(triggerId: string): void;
  /** Closes the popup. */
  close(): void;
  /** Whether the popup is open. */
  get isOpen(): boolean;
}
/** A function that renders the popup's content for the active trigger's payload (Base UI's `PayloadChildRenderFunction`). */
export type PayloadChildRenderFunction<Payload> = (arg: {
  payload: Payload | undefined;
}) => React.ReactNode;
//#endregion
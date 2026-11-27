import { PopoutKind } from "../core/vocabulary.js";
import { FloatBounds } from "../core/types.js";
//#region src/react/popout-host.d.ts
/** What the dock asks a host to open. */
export interface PopoutRequest {
  /** The float's id: stable while the popout lives, usable as a window name. */
  readonly id: string;
  readonly title: string;
  readonly kind: PopoutKind;
  /** Screen bounds to open at, or null for the host's default placement. */
  readonly bounds: FloatBounds | null;
  /** The opener's document: where stylesheets and theme attributes are copied from (DK62). */
  readonly document: Document;
}
/** One open real window. */
export interface PopoutWindow {
  /** The element in the window's document the dock portals the float's tree into. */
  readonly container: HTMLElement;
  /** The window's document (focus, measurements). */
  readonly document: Document;
  /** Closes the window without reporting `onClose` (the dock already docked it back). */
  close(): void;
  /**
   * Called once when the window goes away by any other path (the user closed
   * it, it navigated). The dock docks the float back from inside this call, so
   * the window's document must still be alive while it runs (`pagehide`).
   */
  onClose(listener: () => void): void;
  /** The window's screen bounds now. */
  bounds(): FloatBounds;
}
/** Opens real windows for popouts; null (or a promise of null) means the browser blocked it (DK67). */
export interface PopoutHost {
  open(request: PopoutRequest): PopoutWindow | null | Promise<PopoutWindow | null>;
}
//#endregion
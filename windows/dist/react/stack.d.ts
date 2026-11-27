import { WindowModality } from "../core/vocabulary.js";
import { WindowManager } from "../core/manager.js";
import { WindowData } from "./context.js";
import { RefObject } from "react";
import { OverlayStack } from "@kitora/overlay";
//#region src/react/stack.d.ts
/** The stack entry name of a modal window: `window:<id>`, what a keybinding rule's `overlay` names (K28). */
export declare const WINDOW_ENTRY_PREFIX = "window:";
/** Shared between a desktop's windows: set while a closing window hands focus back, so the next window's focus restore stands aside. */
export interface FocusReturnFlag {
  current: boolean;
}
/** Options of `useWindowEntry`. */
export interface WindowEntryOptions {
  readonly manager: WindowManager<WindowData>;
  readonly id: string;
  readonly modal: WindowModality;
  readonly stack: OverlayStack;
  readonly element: RefObject<HTMLElement | null>;
  /** The window renders as a mobile surface: it is still a stack entry when modal, and still takes focus. */
  readonly focusReturn: FocusReturnFlag;
}
/**
 * Registers one window: a stack entry when modal, focus into the window when a
 * user action opened it (W95), and focus back to the opener when it closes.
 * Runs before the window's `manager.open` (a child's layout effect runs before
 * its parent's), so the active element is still the opener.
 */
export declare function useWindowEntry({ manager, id, modal, stack, element, focusReturn }: WindowEntryOptions): void;
//#endregion
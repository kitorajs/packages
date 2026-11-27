import { InspectorStore } from "../core/storage.js";
//#region src/react/inspector.d.ts
/** The inspector's open state and width, each controlled or uncontrolled, and an optional store to remember them. */
export interface InspectorStateOptions {
  /** Controlled open state. */
  readonly open?: boolean;
  /** Whether the inspector starts open when uncontrolled. @default false */
  readonly defaultOpen?: boolean;
  /** Called when the inspector opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Controlled width, px. */
  readonly width?: number;
  /** The start width when uncontrolled, px. @default 320 */
  readonly defaultWidth?: number;
  /** Called when the width changes, with the new width in px. */
  readonly onWidthChange?: (px: number) => void;
  /** Remember open and width across visits; default none (state lives as long as the component). */
  readonly store?: InspectorStore;
}
/** The inspector's live state from {@link useInspectorState}. */
export interface InspectorState {
  /** Whether the inspector is open. */
  readonly open: boolean;
  /** Opens or closes the inspector (saved to the store, if any). */
  readonly setOpen: (open: boolean) => void;
  /** Clamped to the inspector bounds. */
  readonly width: number;
  /** Sets the width, px (clamped, and saved to the store, if any). */
  readonly setWidth: (px: number) => void;
}
/** The inspector's open state and width, each controlled or uncontrolled; a `store` restores them after mount and saves every change. */
export declare function useInspectorState({ open, defaultOpen, onOpenChange, width, defaultWidth, onWidthChange, store }?: InspectorStateOptions): InspectorState;
//#endregion
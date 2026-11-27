import { DrawerProviderStore } from "@kitora/primitives/core";
import { ReactNode } from "react";
//#region src/ui/indent.d.ts
/** The store behind `OverlayIndent`: which indenting sheets are open, and the live swipe of the frontmost one. */
export type IndentStore = DrawerProviderStore;
/** A new indent store: `set(id, on)`, `active()` and `subscribe()` (the primitives' `Drawer.Provider` store). */
export declare const createIndentStore: () => IndentStore;
/**
 * Wrap the page (not the overlays) in this: it scales back and rounds while an indenting bottom sheet is open. It is a `Drawer.Indent`, so
 * `data-active` / `data-inactive` and the live `--drawer-swipe-progress` / `--drawer-height` are Base UI's.
 */
export declare function OverlayIndent({ className, children }: {
  /** Extra classes on the wrapper. */
  className?: string;
  /** The page content that scales back. */
  children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
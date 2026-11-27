import { TabsterApi } from "../types.js";
import { TabsterGroupNamesStore } from "../group-names.js";
import * as React from "react";
//#region src/ui/arrange-overlay.d.ts
export interface TabsterArrangeOverlayProps {
  /**
   * Live Tabster api. Optional — falls back to the api published by
   * an ancestor `<TabsterProvider>`.
   */
  api?: TabsterApi | null;
  /**
   * Ref to the positioned wrapper element around the dock. The overlay
   * computes its tile rects relative to this. Falls back to
   * `<TabsterDockHost>`'s ref when omitted.
   */
  hostRef?: React.RefObject<HTMLElement | null>;
  /**
   * Shared group-naming store — used to render each tile's name + dot
   * color. Falls back to the provider's store.
   */
  namesStore?: TabsterGroupNamesStore;
  /**
   * Toggle the overlay. When `false`, renders nothing and removes the
   * dim class. Wire to your own "Arrange mode" button.
   */
  active: boolean;
  /**
   * Ref to the element that should receive the `tabster-arrange-mode`
   * class (which dims the panels' content via shipped CSS). Falls
   * back to the dock-host ref. Pass a separate ref to dim a larger
   * area than just the dock.
   */
  tabsterRootRef?: React.RefObject<HTMLElement | null>;
  /**
   * Tailwind classes for the full-bleed dim layer behind tiles. Override
   * for stronger dim, no backdrop blur, etc.
   * @default "bg-background/30 backdrop-blur-[1px]"
   */
  dimClassName?: string;
}
/** Edit-layout mode over the dock: dims it and draws one draggable tile per group, dropped on another tile's edge or center to move the group. */
export declare function TabsterArrangeOverlay({ api: apiProp, hostRef: hostRefProp, namesStore: namesStoreProp, active, tabsterRootRef, dimClassName }: TabsterArrangeOverlayProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
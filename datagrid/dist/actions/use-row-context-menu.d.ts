import { ActionItem } from "./types.js";
import { RowMenuClassNames } from "./row-action-content.js";
import * as React from "react";
//#region src/actions/use-row-context-menu.d.ts
interface Options<TRow> {
  row: TRow;
  rowId?: string;
  actions: ActionItem[];
  /**
   * Show built-in Copy ID + Copy as JSON.
   * @default true
   */
  showCopyHelpers?: boolean;
  /** A first group above `actions` (a grid with `cellSelection` puts its copy and paste items here). */
  leadActions?: ActionItem[];
  /** Classes for the menu's parts: `content` the popup (a `max-w-*` changes its width limit), `item`, `icon`, `label`, `description`. */
  classNames?: RowMenuClassNames;
}
/**
 * Right-click row context menu. Self-contained portal — sidesteps base-ui's
 * outside-click detection so the menu stays open until the user dismisses.
 *
 * Returns:
 *   - `triggerProps` — spread on the `<tr>` to capture contextmenu
 *   - `menu`         — portal'd to document.body
 */
export declare function useRowContextMenu<TRow>({ row, rowId, actions, showCopyHelpers, leadActions, classNames: ownClassNames }: Options<TRow>): {
  triggerProps: {
    onContextMenu: (e: React.MouseEvent) => void;
  };
  menu: import("react/jsx-runtime").JSX.Element;
  open: boolean;
  close: () => void;
};
//#endregion
export {};
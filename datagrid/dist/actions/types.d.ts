import { ReactNode } from "react";
//#region src/actions/types.d.ts
/**
 * A single row action — used by both the inline icon-button strips and
 * the ellipsis dropdown menu and the right-click context menu.
 *
 * Three variants:
 *   - `onAction` — fires the callback directly
 *   - `url`      — navigates (anchor)
 *   - `confirm`  — shows a confirm dialog before firing `onConfirm`
 */
export type ActionItem = {
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
  onAction: () => void | Promise<void>;
  disabled?: boolean;
  destructive?: boolean;
  /** Tooltip text (used by inline icon-button strips). */
  tooltip?: string;
  /**
   * What the action does, in a short line under its label in the row menu and the context menu ("Removed from every
   * list; nothing is deleted"). The item names it in `aria-describedby`. An inline icon button uses it as its tooltip
   * when it is text and `tooltip` is not set.
   */
  description?: ReactNode;
} | {
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
  url: string;
  disabled?: boolean;
  destructive?: boolean;
  tooltip?: string;
  /**
   * What the action does, in a short line under its label in the row menu and the context menu ("Removed from every
   * list; nothing is deleted"). The item names it in `aria-describedby`. An inline icon button uses it as its tooltip
   * when it is text and `tooltip` is not set.
   */
  description?: ReactNode;
} | {
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
  confirm: {
    title?: string;
    message?: ReactNode;
    confirmLabel?: string;
    destructive?: boolean;
    onConfirm: () => void | Promise<void>;
  };
  disabled?: boolean;
  destructive?: boolean;
  tooltip?: string;
  /**
   * What the action does, in a short line under its label in the row menu and the context menu ("Removed from every
   * list; nothing is deleted"). The item names it in `aria-describedby`. An inline icon button uses it as its tooltip
   * when it is text and `tooltip` is not set.
   */
  description?: ReactNode;
};
/**
 * Ellipsis-menu placement on the row. `start` and `end` follow the reading direction; `left` and `right` name the
 * grid's leading and trailing action slots (`leftActions` / `rightActions`), which are drawn in column order.
 */
export type ActionsPlacement = 'left' | 'right' | 'start' | 'end';
//#endregion
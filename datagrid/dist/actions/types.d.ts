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
} | {
  label: string;
  icon?: React.ComponentType<{
    className?: string;
  }>;
  url: string;
  disabled?: boolean;
  destructive?: boolean;
  tooltip?: string;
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
};
/**
 * Ellipsis-menu placement on the row. `start` and `end` follow the reading direction; `left` and `right` name the
 * grid's leading and trailing action slots (`leftActions` / `rightActions`), which are drawn in column order.
 */
export type ActionsPlacement = 'left' | 'right' | 'start' | 'end';
//#endregion
import { ActionItem } from "./types.js";
//#region src/actions/row-action-buttons.d.ts
export interface RowActionButtonsProps {
  /** The actions to show, one icon button each. */
  actions: ActionItem[];
  /** Extra classes for the button strip. */
  className?: string;
}
/**
 * Inline icon-button strip for a row (left or right slot). Renders one
 * compact icon per action; falls back to first letter when no icon set.
 *
 * Confirm-style actions open `<ConfirmDialog>` before firing.
 */
export declare function RowActionButtons({ actions, className }: RowActionButtonsProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
import * as React from "react";
//#region src/ui/data-grid-load-more-button.d.ts
export interface DataGridLoadMoreButtonProps {
  /**
   * Which end to load: `down` appends later rows, `up` prepends earlier ones.
   * @default "down"
   */
  direction?: 'up' | 'down';
  /** Extra classes for the button. */
  className?: string;
  /** Replace the button label. Receives the current loading state. */
  children?: React.ReactNode | ((args: {
    loading: boolean;
  }) => React.ReactNode);
  /** Replace the end-state when no more rows can be fetched. */
  endSlot?: React.ReactNode;
}
/** A "Load more" button for `infinite` mode, the click-driven version of `DataGridInfiniteAnchor`; renders nothing in other modes. */
export declare function DataGridLoadMoreButton({ direction, className, children, endSlot }: DataGridLoadMoreButtonProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
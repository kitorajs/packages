//#region src/ui/data-grid-first-last-buttons.d.ts
export interface DataGridFirstLastButtonsProps {
  /** Extra classes for the button group. */
  className?: string;
  /**
   * Show only first / only last / both.
   * @default "both"
   */
  show?: 'first' | 'last' | 'both';
}
/** First-page and last-page buttons; renders nothing in `infinite` mode. */
export declare function DataGridFirstLastButtons({ className, show }: DataGridFirstLastButtonsProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
//#region src/ui/data-grid-selection-indicator.d.ts
export interface DataGridSelectionIndicatorProps {
  /** Render even when selection is empty. Default `false`. */
  alwaysShow?: boolean;
  /** Extra className merged onto the chip. */
  className?: string;
}
/** An "N selected" chip with a Clear button, for any layout's toolbar or footer; hidden while nothing is selected. */
export declare function DataGridSelectionIndicator({ alwaysShow, className }: DataGridSelectionIndicatorProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
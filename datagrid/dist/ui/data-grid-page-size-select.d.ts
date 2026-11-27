import * as React from "react";
//#region src/ui/data-grid-page-size-select.d.ts
export interface DataGridPageSizeSelectProps {
  /**
   * Choices users see; the current size is added when it is not among them.
   * @default [10, 20, 50, 100]
   */
  options?: readonly number[];
  /**
   * Label rendered before the select; it names the select. `null` hides it visually and keeps it as the name.
   * @default "Per page"
   */
  label?: React.ReactNode;
  /** Extra classes for the picker. */
  className?: string;
}
/** A rows-per-page picker for every pagination mode, wired to the UI state's `pageSize`. */
export declare function DataGridPageSizeSelect({ options, label, className }: DataGridPageSizeSelectProps): import("react/jsx-runtime").JSX.Element;
//#endregion
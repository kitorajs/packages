import * as React from "react";
//#region src/ui/data-grid-jump-to-page.d.ts
export interface DataGridJumpToPageProps {
  /** Extra classes for the field. */
  className?: string;
  /**
   * Label rendered before the input; it names the input. `null` hides it visually and keeps it as the input's name.
   * @default "Go to page"
   */
  label?: React.ReactNode;
}
/** A "Go to page" number field for `numbered` mode; renders nothing in other modes. */
export declare function DataGridJumpToPage({ className, label }: DataGridJumpToPageProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
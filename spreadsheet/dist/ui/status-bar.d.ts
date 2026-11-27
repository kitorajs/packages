import { ReactNode } from "react";
//#region src/ui/status-bar.d.ts
/** `children` sit after the selection size. Selection size plus Sum / Average / Count of its numbers, like the bar under Excel. */
export declare function SpreadsheetStatusBar({ className, children }: {
  /** Classes for the bar. */
  readonly className?: string;
  /** Extra content placed after the selection size, before the stats. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
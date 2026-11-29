import { ToolbarProps } from "./toolbar.js";
import * as React from "react";
//#region src/bulk-action-bar.d.ts
/** Every string the bar shows or announces. Pass any subset through `labels`; the rest stay English. */
export interface BulkActionBarLabels {
  /** The toolbar's accessible name (an `aria-label` prop wins over it). */
  toolbar: string;
  /** The text after the count badge: "selected", or "selected of 240" when a total is known. */
  selected: (count: number, total: number | undefined) => string;
  /** What the live region says when the count changes: "3 selected", "3 of 240 selected". */
  announcement: (count: number, total: number | undefined) => string;
  /** What the live region says as the bar leaves (the selection was cleared). */
  cleared: string;
  /** The clear button's accessible name. */
  clear: string;
  /** The "Select all" button's text. */
  selectAll: (total: number) => string;
}
/** The bar's English strings, the defaults `labels` overrides. */
export declare const BULK_ACTION_BAR_LABELS: BulkActionBarLabels;
export interface BulkActionBarProps extends Omit<ToolbarProps, 'children' | 'className' | 'render' | 'density'> {
  /** How many items are selected; the bar shows while it is above 0 and leaves when it reaches 0. */
  count: number;
  /** Called when the selection should be cleared: the clear button, or Escape while focus is in the bar. */
  onClear: () => void;
  /** The actions, between the count and the clear button; `ToolbarButton`s join the bar's arrow-key navigation. */
  children?: React.ReactNode;
  /** Classes for the bar. */
  className?: string;
  /** Total available count, for "Select all" / "10 of 240 selected". */
  total?: number;
  /** Selects every item: given it (and a `total`), the bar offers "Select all {total}" while `count < total`. */
  onSelectAll?: () => void;
  /** Override any of the bar's strings (see `BulkActionBarLabels`). */
  labels?: Partial<BulkActionBarLabels>;
}
/** The `BulkActionBar` props an app sets once (`UIDefaultsProvider bulkActionBar`): its words, merged with the use's own `labels`. */
export type BulkActionBarDefaults = Partial<Pick<BulkActionBarProps, 'labels'>>;
/** The floating toolbar shown while items are selected: the count, optional "Select all", the caller's actions and a clear button, with the count announced politely. */
declare function BulkActionBar({ count, onClear, children, className, total, onSelectAll, labels: labelsProp, onKeyDown, ref, ...props }: BulkActionBarProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export { BulkActionBar };
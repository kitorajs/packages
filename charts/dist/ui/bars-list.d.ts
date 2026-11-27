import { ChartFrameOptions } from "./frame.js";
import { ReactNode } from "react";
//#region src/ui/bars-list.d.ts
/** Props of `BarsList`. */
export interface BarsListProps<T> extends Omit<ChartFrameOptions, "tableToggle" | "showTable" | "defaultShowTable" | "onShowTableChange"> {
  /** The rows. */
  readonly data: readonly T[];
  /** Reads a row's name. */
  readonly label: (row: T) => string;
  /** Reads a row's value; negative values count as zero. */
  readonly value: (row: T) => number;
  /** Per-row bar colour (tinted toward the surface); default the first palette slot. */
  readonly color?: (row: T, index: number) => string;
  /** The list's name; shown in the header and used as its accessible name. */
  readonly title: string;
  /**
   * Whether to order rows largest first; `false` keeps the input order.
   * @default true
   */
  readonly sort?: boolean;
  /** The value of a full bar; default the largest value. */
  readonly max?: number;
  /** How many rows to show; the rest are not drawn and a line says how many were left out. */
  readonly limit?: number;
  /** Formats the values. Default: the formats adapter's `number`. */
  readonly formatValue?: (value: number) => string;
  /** A header over the names ("Page"); with `valueLabel` the list becomes a two-column table. */
  readonly barsLabel?: string;
  /** A header over the values ("Views"). */
  readonly valueLabel?: string;
  /**
   * Each row's height in pixels (44 at least when rows are links or buttons).
   * @default 28
   */
  readonly barHeight?: number;
  /**
   * The shortest bar in pixels, so a small value still shows.
   * @default 4
   */
  readonly minBarSize?: number;
  /** Makes each row a link to this URL. */
  readonly href?: (row: T) => string;
  /** Makes each row a button that calls this. Ignored with `href`. */
  readonly onSelect?: (row: T) => void;
  /** Content before the name (an icon, a favicon). */
  readonly renderLabel?: (row: T) => ReactNode;
}
/** A ranked list of horizontal bars in HTML: names and values as text over bars sized by share of the largest. */
export declare function BarsList<T>(props: BarsListProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion
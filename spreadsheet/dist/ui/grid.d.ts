import { CellDisplay } from "../core/store.js";
import { TextMeasurer } from "../dom/measure.js";
import { GridKeymap } from "../dom/keymap.js";
import "../dom/index.js";
import { ReactNode } from "react";
//#region src/ui/grid.d.ts
/** Extra classes per part of the grid, merged after the defaults. */
export interface SpreadsheetGridClassNames {
  /** Every data cell (state is on `data-selected`, `data-active`, `data-error`, `data-align`). */
  readonly cell?: string;
  /** Column letter headers (`data-selected` when the column is in the selection). */
  readonly columnHeader?: string;
  /** Row number headers (`data-selected` when the row is in the selection). */
  readonly rowHeader?: string;
  /** The in-cell editor input. */
  readonly editor?: string;
  /** The fill handle square. */
  readonly fillHandle?: string;
}
/** What a `renderCell` slot receives for one visible cell. */
export interface GridCellSlotProps {
  /** The cell's row index, from 0. */
  readonly row: number;
  /** The cell's column index, from 0. */
  readonly col: number;
  /** The text the grid would draw (the formatted value, or the draft while the formula bar edits this cell). */
  readonly text: string;
  /** The cell's formatted text plus its alignment, bold, italic and error flags. */
  readonly display: CellDisplay;
}
export interface SpreadsheetGridProps {
  /** Classes for the scroll container (the grid root; `data-editing` is set while a cell is edited). */
  readonly className?: string;
  /** Classes for the grid's inner parts: cells, headers, editor, fill handle. */
  readonly classNames?: SpreadsheetGridClassNames;
  /**
   * Accessible name of the grid.
   * @default "Spreadsheet"
   */
  readonly label?: string;
  /**
   * The keyboard: Excel / Sheets keys by default. Wrap it to add or override keys.
   * @default `defaultGridKeymap`
   */
  readonly keymap?: GridKeymap;
  /**
   * How auto-fit measures text: by default a canvas measurer with the grid's font.
   * @default `defaultMeasure`
   */
  readonly measureText?: TextMeasurer;
  /** Draw a cell's content yourself (a badge, a link, a sparkline). Return null to draw the default text. */
  readonly renderCell?: (cell: GridCellSlotProps) => ReactNode;
}
/** The grid. Place it inside `<SpreadsheetProvider>` / `<Spreadsheet.Root>` (or use `<Spreadsheet>`, which does). */
export declare function SpreadsheetGrid({ className, classNames, label, keymap, measureText, renderCell }: SpreadsheetGridProps): import("react/jsx-runtime").JSX.Element;
//#endregion
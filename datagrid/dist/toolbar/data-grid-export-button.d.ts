import { CsvField } from "./csv.js";
//#region src/toolbar/data-grid-export-button.d.ts
/** A file format the export button can write. */
export type DataGridExportFormat = 'csv' | 'json' | 'markdown';
export interface DataGridExportButtonProps<TRow> {
  /** Field definitions: tuples of `[header, getValue]`. */
  fields: ReadonlyArray<CsvField<TRow>>;
  /**
   * Output filename — extension auto-appended per format if not present.
   * Function form re-evaluates on each click (e.g. for timestamps).
   *
   * @example `() => \`users-\${new Date().toISOString().slice(0,10)}\``
   * @default "export"
   */
  filename?: string | (() => string);
  /**
   * Which page-scope items to render.
   * @default "both"
   */
  mode?: 'page' | 'all' | 'both';
  /**
   * Which output formats to offer.
   * @default ["csv"]
   */
  formats?: DataGridExportFormat[];
  /**
   * Trigger label override.
   * @default "Export"
   */
  label?: string;
  /** Whether to hide the download icon on the trigger. */
  hideIcon?: boolean;
  /**
   * Cap on "all matching"; fetchAll stops paging once reached.
   * @default 1000
   */
  maxAllRows?: number;
}
/**
 * Adapter-driven export. Reads `rows` (current page), `totalCount`, and
 * `fetchAll` from `useDataGrid()` — no caller wiring needed.
 *
 * Single format + mode → renders a plain button.
 * Multiple formats / both modes → renders a dropdown with grouped items.
 */
export declare function DataGridExportButton<TRow>({ fields, filename, mode, formats, label, hideIcon, maxAllRows }: DataGridExportButtonProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion
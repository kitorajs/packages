import { CellIssue, ColumnMapping, CsvTable, ImportField, ImportRow, ImportValue } from "../core/import.js";
//#region src/react/use-import.d.ts
/** The import wizard's steps, in order. */
export declare const IMPORT_STEPS: readonly ["upload", "map", "review", "done"];
/** One of `IMPORT_STEPS`. */
export type ImportStep = (typeof IMPORT_STEPS)[number];
/** The outcome of a finished import: the typed records plus the rows left out. */
export interface ImportResult {
  readonly records: readonly Readonly<Record<string, ImportValue>>[];
  /** Rows left out because they still had issues. */
  readonly skipped: readonly ImportRow[];
  /** Rows the user deleted during review. */
  readonly removed: number;
}
export interface ImportWizardState {
  /** The step the wizard is on. */
  readonly step: ImportStep;
  /** The uploaded file's name, or `null` before upload or when none was given. */
  readonly fileName: string | null;
  /** The parsed upload, or `null` before upload. */
  readonly table: CsvTable | null;
  /** The field id each source column maps to, by column index (`null` skips the column). */
  readonly mapping: ColumnMapping;
  /** Field ids `autoMap` picked, so the mapper can badge them. */
  readonly autoMapped: ColumnMapping;
  /** Problems with the current mapping (`mappingIssues`): required fields with no column and fields fed by two columns. */
  readonly mappingProblems: readonly string[];
  /** The mapped rows under review, with the user's edits. */
  readonly rows: readonly ImportRow[];
  /** Every cell that fails validation, re-checked on each edit; empty before review. */
  readonly issues: readonly CellIssue[];
  /** The issue message per cell, keyed `row:field` (see `issueIndex`). */
  readonly issueAt: ReadonlyMap<string, string>;
  /** The finished import, or `null` until `finish` runs. */
  readonly result: ImportResult | null;
  /** Parses the uploaded text, auto-maps its columns and moves to the map step. */
  readonly load: (text: string, fileName?: string) => void;
  /** Maps a column to a field (or `null` to skip it); a field taken by another column is freed there. */
  readonly setColumn: (column: number, fieldId: string | null) => void;
  /** Applies the mapping to every row and moves to the review step. */
  readonly review: () => void;
  /** Changes one cell of a review row. */
  readonly editCell: (row: number, fieldId: string, value: string) => void;
  /** Deletes a review row; it counts towards `ImportResult.removed`. */
  readonly removeRow: (row: number) => void;
  /** Coerces the clean rows, moves to the done step and returns the result. */
  readonly finish: () => ImportResult;
  /** Goes back one step. */
  readonly back: () => void;
  /** Clears everything and returns to the upload step. */
  readonly reset: () => void;
}
/**
 * The wizard's two seams. `parse` turns the uploaded text into a table (default: `parseCsv`; swap in
 * a TSV, fixed-width or spreadsheet reader); `mapColumns` guesses the column → field mapping
 * (default: `autoMap`; swap in a saved mapping or a smarter matcher). Keep both stable.
 */
export interface ImportAdapters {
  readonly parse?: (text: string) => CsvTable;
  readonly mapColumns?: (headers: readonly string[], fields: readonly ImportField[]) => ColumnMapping;
}
/** Drives an import of rows into `fields`. `finish` returns the typed records and the rows skipped for issues. */
export declare function useImportWizard(fields: readonly ImportField[], adapters?: ImportAdapters): ImportWizardState;
//#endregion
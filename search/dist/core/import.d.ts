//#region src/core/import.d.ts
/** A parsed CSV file: the header row, the body rows padded to the same width, and the delimiter used. */
export interface CsvTable {
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly delimiter: string;
}
/** The delimiters `detectDelimiter` considers, in tie-break order. */
export declare const CSV_DELIMITERS: readonly [",", ";", "\t", "|"];
/** Picks the delimiter that splits the first line into the most cells (outside quotes). */
export declare function detectDelimiter(text: string): string;
/**
 * Parses CSV text: quoted cells may hold delimiters, newlines and doubled
 * quotes (`""`); CRLF and LF both end rows; a BOM is dropped; blank lines are
 * skipped. The first row becomes `headers` (trimmed); short rows are padded so
 * every row has one cell per header.
 */
export declare function parseCsv(input: string, options?: {
  readonly delimiter?: string;
  readonly header?: boolean;
}): CsvTable;
/** The value types an import field can have; each has its own validation and coercion. */
export declare const IMPORT_FIELD_TYPES: readonly ["text", "number", "date", "boolean", "email", "select"];
/** One of `IMPORT_FIELD_TYPES`. */
export type ImportFieldType = (typeof IMPORT_FIELD_TYPES)[number];
/** A target field rows are imported into. */
export interface ImportField {
  readonly id: string;
  readonly label: string;
  readonly type: ImportFieldType;
  readonly required?: boolean;
  /** No two rows may share a value (compared case-insensitively, trimmed). */
  readonly unique?: boolean;
  /** Allowed values for `select` (matched case-insensitively; the canonical spelling is stored). */
  readonly options?: readonly string[];
  /** Other header names that should auto-map to this field ("E-mail", "mail"). */
  readonly aliases?: readonly string[];
  /** An extra check after the type check; return a message to reject the value. */
  readonly validate?: (value: string) => string | null;
}
/** Field id per source column (index = column); null = column ignored. */
export type ColumnMapping = readonly (string | null)[];
/**
 * Maps each header to the best unclaimed field: exact name / id / alias match
 * first, then a header that contains a field name (or the reverse). Each field
 * is claimed at most once; unmatched columns map to null.
 */
export declare function autoMap(headers: readonly string[], fields: readonly ImportField[]): ColumnMapping;
/** Problems with a mapping itself: required fields with no column, and fields fed by two columns. */
export declare function mappingIssues(mapping: ColumnMapping, fields: readonly ImportField[]): readonly string[];
/** One source row as field values, keeping the 1-based source line for messages. */
export interface ImportRow {
  readonly line: number;
  readonly values: Readonly<Record<string, string>>;
}
/** Applies a mapping to raw rows. `firstLine` is the source line of `rows[0]` (2 when a header row came first). */
export declare function mapRows(rows: readonly (readonly string[])[], mapping: ColumnMapping, firstLine?: number): readonly ImportRow[];
/** A coerced cell value in an imported record; `null` for an empty cell. */
export type ImportValue = string | number | boolean | null;
/** A cell that failed, addressed by row index (into the mapped rows) and field id. */
export interface CellIssue {
  readonly row: number;
  readonly field: string;
  readonly message: string;
}
/** Parses "1,234.50", "$12", "-3" etc.; NaN when it is not a number. */
export declare function parseNumber(raw: string): number;
/** Parses an ISO date (`2026-03-04`) or a month-name date (`Mar 4, 2026`) into `YYYY-MM-DD`; numeric slash dates are rejected as ambiguous (03/04 is March or April). Null when invalid. */
export declare function parseDate(raw: string): string | null;
/** Converts one cell to its field's type, or returns an error message. Empty cells are null (required is checked separately). */
export declare function coerceCell(raw: string, field: ImportField): {
  readonly ok: true;
  readonly value: ImportValue;
} | {
  readonly ok: false;
  readonly message: string;
};
/** Every bad cell across the rows: type errors, missing required values and duplicates of unique fields. */
export declare function validateRows(rows: readonly ImportRow[], fields: readonly ImportField[]): readonly CellIssue[];
/** Issues indexed by `row:field` for O(1) lookup while rendering a grid. */
export declare function issueIndex(issues: readonly CellIssue[]): ReadonlyMap<string, string>;
/** Typed records for the rows with no issues (the rest are reported as skipped). */
export declare function coerceRows(rows: readonly ImportRow[], fields: readonly ImportField[], issues: readonly CellIssue[]): {
  readonly records: readonly Readonly<Record<string, ImportValue>>[];
  readonly skipped: readonly number[];
};
/** Writes rows back to CSV (the inverse of `parseCsv`), e.g. to download the rows that failed. */
export declare function toCsv(headers: readonly string[], rows: readonly (readonly string[])[], delimiter?: string): string;
//#endregion
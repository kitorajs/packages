//#region src/toolbar/csv.d.ts
/**
 * CSV utilities used by `<DataGridExportButton>`.
 * Dependency-free so they're easy to swap or extend with TSV / JSON / Markdown.
 */
export type CsvField<T> = readonly [header: string, get: (row: T) => string | number | boolean | null | undefined];
/** Properly quote a CSV cell — wraps in `"…"` and doubles internal quotes
 *  whenever the value contains `"`, `,`, `\r`, or `\n`. */
export declare function csvEscape(v: string | number | boolean | null | undefined): string;
/** Serialize rows into a CSV string. Header row first. */
export declare function rowsToCsv<T>(rows: T[], fields: ReadonlyArray<CsvField<T>>): string;
/** Trigger a browser download of the given CSV string. SSR-safe (no-op). */
export declare function downloadCsvString(filename: string, csv: string): void;
/** One-shot helper: serialize + download. */
export declare function downloadCsv<T>(filename: string, rows: T[], fields: ReadonlyArray<CsvField<T>>): void;
/** Project rows through `fields` into plain `Record<header, value>` and stringify. */
export declare function rowsToJson<T>(rows: T[], fields: ReadonlyArray<CsvField<T>>, indent?: number): string;
/** Downloads the rows as a JSON array of objects keyed by each field's header. */
export declare function downloadJson<T>(filename: string, rows: T[], fields: ReadonlyArray<CsvField<T>>): void;
/** GitHub-flavored markdown table. */
export declare function rowsToMarkdown<T>(rows: T[], fields: ReadonlyArray<CsvField<T>>): string;
/** Downloads the rows as a Markdown table with one column per field. */
export declare function downloadMarkdown<T>(filename: string, rows: T[], fields: ReadonlyArray<CsvField<T>>): void;
//#endregion
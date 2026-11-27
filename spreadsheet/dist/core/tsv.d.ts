//#region src/core/tsv.d.ts
/** Rows of fields → TSV text (no trailing newline). */
export declare function toTsv(rows: readonly (readonly string[])[]): string;
/**
 * TSV text → rows of fields. Accepts `\n` and `\r\n`, quoted fields with embedded
 * tabs, newlines and doubled quotes, and drops the one trailing newline most apps add.
 */
export declare function parseTsv(text: string): string[][];
/**
 * The seam between the sheet and the system clipboard: how a block of cell texts becomes
 * clipboard text and back. The default is TSV (what Excel and Sheets put on the clipboard);
 * swap it for CSV, Markdown tables or JSON.
 */
export interface ClipboardCodec {
  encode(lines: readonly (readonly string[])[]): string;
  decode(text: string): string[][];
}
/** The default clipboard codec: tab-separated values with quoting. */
export declare const tsvCodec: ClipboardCodec;
//#endregion
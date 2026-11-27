//#region src/core/values.d.ts
/** Every error a cell can show. `#CIRC!` marks a formula that depends on itself. */
export declare const ERROR_CODES: readonly ["#DIV/0!", "#REF!", "#NAME?", "#VALUE!", "#CIRC!", "#ERROR!", "#N/A"];
/** One of `ERROR_CODES`. */
export type ErrorCode = (typeof ERROR_CODES)[number];
/** An error value a cell computes, such as `#DIV/0!`. */
export interface SheetError {
  readonly error: ErrorCode;
}
/** A computed cell value. `null` is an empty cell. */
export type CellValue = number | string | boolean | null | SheetError;
/** Makes the error value for `error`. */
export declare function sheetError(error: ErrorCode): SheetError;
/** Whether a computed value is an error rather than a number, text, boolean or blank. */
export declare function isError(value: CellValue): value is SheetError;
/** The number formats the toolbar offers. `general` prints numbers as typed. */
export declare const NUMBER_FORMATS: readonly ["general", "number", "currency", "percent", "date"];
/** One of `NUMBER_FORMATS`. */
export type NumberFormat = (typeof NUMBER_FORMATS)[number];
/** The horizontal alignments a cell can take. */
export declare const ALIGNMENTS: readonly ["left", "center", "right"];
/** One of `ALIGNMENTS`. */
export type Align = (typeof ALIGNMENTS)[number];
/** Per-cell formatting. Every field is optional; absent means the default for the value's kind. */
export interface CellFormat {
  readonly num?: NumberFormat;
  /** Fraction digits for number, currency and percent. */
  readonly decimals?: number;
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly align?: Align;
}
/** Fraction digits used when a format sets none (Excel's defaults). */
export declare const DEFAULT_DECIMALS: Readonly<Record<NumberFormat, number>>;
/** The most fraction digits the decimals buttons go to. */
export declare const MAX_DECIMALS = 10;
/** A literal parsed from typed input, with the format the input implied ("12%" implies percent). */
export interface ParsedLiteral {
  readonly value: CellValue;
  readonly inferred?: NumberFormat;
}
/** Year, month (1-12) and day → serial day number. */
export declare function dateSerial(year: number, month: number, day: number): number;
/** Serial day number → `YYYY-MM-DD`. */
export declare function serialToIso(serial: number): string;
/**
 * The seam that turns typed input (anything not starting with `=`) into a value. Swap it to
 * accept `1.234,5`, `15/10/2026` or your own literal kinds; the default is `parseLiteral`.
 */
export type LiteralParser = (input: string) => ParsedLiteral;
/**
 * Parse what a user typed into a constant. A leading apostrophe forces text
 * (`'0042` stays `"0042"`); formulas (`=…`) are the engine's job, not this one.
 */
export declare function parseLiteral(input: string): ParsedLiteral;
/** Locale the default formatter prints numbers in. */
export declare const DEFAULT_LOCALE = "en-US";
/** ISO 4217 code the default formatter's currency format uses. */
export declare const DEFAULT_CURRENCY = "USD";
/**
 * The seam that turns a computed value into the text a cell shows. The store calls it for
 * every visible cell, so keep it cheap (cache `Intl` objects). Swap it to print another
 * locale or currency, a different date style, or your own number kinds; the default is
 * `createValueFormatter()`.
 */
export interface ValueFormatter {
  format(value: CellValue, format?: CellFormat, inferred?: NumberFormat): string;
}
/** Options for `createValueFormatter`: locale, currency and date style. */
export interface ValueFormatterOptions {
  /** BCP 47 locale for number, currency and percent (default `en-US`). */
  readonly locale?: string;
  /** ISO 4217 currency code for the currency format (default `USD`). */
  readonly currency?: string;
  /** How a date serial prints (default `YYYY-MM-DD`). */
  readonly date?: (serial: number) => string;
}
/** The default formatter, for a locale and currency of your choice. Errors, booleans and text print the same in every locale. */
export declare function createValueFormatter(options?: ValueFormatterOptions): ValueFormatter;
/** The formatter a store uses when the host passes none (en-US, USD, ISO dates). */
export declare const defaultValueFormatter: ValueFormatter;
/** The text a cell shows for `value` under `format` (falling back to the format the input implied), with the default formatter. */
export declare function formatValue(value: CellValue, format?: CellFormat, inferred?: NumberFormat): string;
/** Where a value sits in its cell when the format sets no alignment: numbers right, text left. */
export declare function defaultAlign(value: CellValue): Align;
/** Two formats are equal when every field matches (absent and undefined are the same). */
export declare function sameFormat(a: CellFormat | undefined, b: CellFormat | undefined): boolean;
/** A format with its empty fields dropped; `undefined` when nothing is left. */
export declare function compactFormat(format: CellFormat): CellFormat | undefined;
//#endregion
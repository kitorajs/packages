import { CellFormat, CellValue, LiteralParser, NumberFormat } from "./values.js";
import { EvalContext, FunctionTable } from "./formula.js";
//#region src/core/engine.d.ts
/** What a cell stores: the raw input (a literal or `=formula`) and its format. */
export interface CellData {
  readonly input: string;
  readonly format?: CellFormat;
}
/** One write: `cell: undefined` deletes the cell. */
export interface CellWrite {
  readonly row: number;
  readonly col: number;
  readonly cell: CellData | undefined;
}
/** The engine's seams. Every one is optional; the defaults are the built-in functions and `parseLiteral`. */
export interface EngineOptions {
  /**
   * Extra functions, by name (any case), merged over `BUILTIN_FUNCTIONS`: a name already
   * built in is overridden. Pass `{ ...BUILTIN_FUNCTIONS }` minus some keys with
   * `replaceFunctions` to drop built-ins.
   */
  readonly functions?: FunctionTable;
  /** Use `functions` as the whole table instead of merging it over the built-ins. */
  readonly replaceFunctions?: boolean;
  /** How typed (non-formula) input becomes a value. */
  readonly parseLiteral?: LiteralParser;
}
/** The function table an engine resolves calls against for `options`, names upper-cased. */
export declare function functionTable(options?: EngineOptions): FunctionTable;
/**
 * The formula engine behind a sheet: holds every cell's input and format, parses formulas, tracks which cells
 * depend on which, and recomputes only the affected values after a write. No DOM, no React.
 */
export declare class SheetEngine implements EvalContext {
  readonly rows: number;
  readonly cols: number;
  readonly functions: FunctionTable;
  private readonly parseLiteral;
  private readonly cells;
  private readonly values;
  private readonly inferred;
  private readonly formulas;
  /** precedent key → formula keys that reference it directly. */
  private readonly readers;
  /** column → formula keys with a range covering that column, with those ranges. */
  private readonly rangeReaders;
  private extentCache;
  constructor(rows: number, cols: number, options?: EngineOptions);
  cell(row: number, col: number): CellData | undefined;
  input(row: number, col: number): string;
  value(row: number, col: number): CellValue;
  /** The format a cell's input implied (`12%` → percent), used when the cell sets none. */
  inferredFormat(row: number, col: number): NumberFormat | undefined;
  hasData(row: number, col: number): boolean;
  /** Rows and columns up to the last cell holding input (0 × 0 for an empty sheet). */
  extent(): {
    readonly rows: number;
    readonly cols: number;
  };
  /** Every stored cell with its address, in no particular order. */
  entries(): {
    readonly row: number;
    readonly col: number;
    readonly cell: CellData;
  }[];
  /** Number of stored cells (for devtools and the status bar). */
  get size(): number;
  /** Apply writes and recalculate what they affect. Returns the keys whose value may have changed. */
  write(writes: Iterable<CellWrite>): Set<number>;
  private unregister;
  private register;
  /** Formulas that read `key` directly or through a range. */
  private dependentsOf;
  /** Recompute every formula downstream of `changed`, in dependency order. */
  private recalc;
  /** Recalculate every formula in the sheet (after a bulk load). */
  recalcAll(): void;
  private evaluateInOrder;
  private evaluateCell;
}
//#endregion
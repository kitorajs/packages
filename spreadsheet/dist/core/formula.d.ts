import { CellAddr, CellRange } from "./address.js";
import { CellValue, ErrorCode, SheetError } from "./values.js";
//#region src/core/formula.d.ts
/** One reference as written: where it points and which parts carry a `$`. */
export interface RefSpec {
  readonly row: number;
  readonly col: number;
  readonly absRow: boolean;
  readonly absCol: boolean;
}
/** A node of a parsed formula's syntax tree, told apart by `k` (number, text, reference, range, operator, call…). */
export type FormulaNode = {
  readonly k: "num";
  readonly v: number;
} | {
  readonly k: "str";
  readonly v: string;
} | {
  readonly k: "bool";
  readonly v: boolean;
} | {
  readonly k: "ref";
  readonly ref: RefSpec;
} | {
  readonly k: "range";
  readonly a: RefSpec;
  readonly b: RefSpec;
} | {
  readonly k: "neg";
  readonly arg: FormulaNode;
} | {
  readonly k: "pct";
  readonly arg: FormulaNode;
} | {
  readonly k: "bin";
  readonly op: string;
  readonly l: FormulaNode;
  readonly r: FormulaNode;
} | {
  readonly k: "call";
  readonly name: string;
  readonly args: readonly FormulaNode[];
};
/** A parsed formula, or the reason it does not parse (the cell then shows `#ERROR!` / `#NAME?`). */
export type ParsedFormula = {
  readonly ok: true;
  readonly ast: FormulaNode;
} | {
  readonly ok: false;
  readonly error: ErrorCode;
  readonly message: string;
};
/** True when cell input is a formula (`=` followed by something). */
export declare function isFormula(input: string): boolean;
/** Parse cell input that starts with `=`. */
export declare function parseFormula(input: string): ParsedFormula;
/** Every cell a formula reads: single references and ranges, kept apart so a range never expands. */
export interface FormulaRefs {
  readonly points: readonly CellAddr[];
  readonly ranges: readonly CellRange[];
}
/** Every cell and range a parsed formula reads, for dependency tracking. */
export declare function collectRefs(ast: FormulaNode): FormulaRefs;
/** A reference's position in the source text, for highlighting while editing. */
export interface RefSpan {
  readonly start: number;
  readonly end: number;
  readonly ref: RefSpec;
}
/** The references in a formula's text with their offsets (offsets count the leading `=`). Empty when it does not lex. */
export declare function refSpans(input: string): RefSpan[];
/**
 * Move a formula by `dRow` / `dCol` the way copying it does: relative parts shift,
 * `$` parts stay. A reference pushed off the sheet's top or left edge becomes `#REF!`.
 * Text that does not lex is returned unchanged.
 */
export declare function shiftFormula(input: string, dRow: number, dCol: number): string;
/**
 * One argument a function receives: a scalar, or a range's values flattened row by row
 * (`{ range }`), so an aggregate can skip text in ranges but coerce a direct argument, as Excel does.
 */
export type FunctionArg = CellValue | {
  readonly range: readonly CellValue[];
};
/**
 * A spreadsheet function: evaluated arguments in, a value out. Never throw; return an
 * error value (`sheetError("#VALUE!")`) instead. Arguments are evaluated eagerly, so a
 * lazy function like `IF` cannot be written this way (it is built into the evaluator).
 */
export type SheetFunction = (args: readonly FunctionArg[]) => CellValue;
/** Functions by UPPER-CASE name (the lexer upper-cases what the user types). */
export type FunctionTable = Readonly<Record<string, SheetFunction>>;
/** How the evaluator reads the sheet. */
export interface EvalContext {
  readonly rows: number;
  readonly cols: number;
  /** The computed value of a cell inside the sheet. */
  value(row: number, col: number): CellValue;
  /** The function table calls resolve against; absent means `BUILTIN_FUNCTIONS`. */
  readonly functions?: FunctionTable;
}
/** Whether a function argument is a range (its values flattened) rather than a single value. */
export declare function isRangeArg(a: FunctionArg): a is {
  readonly range: readonly CellValue[];
};
/** Coerce a value to a number as arithmetic does: blank is 0, TRUE is 1, numeric text parses, other text is `#VALUE!`. */
export declare function toNumber(v: CellValue): number | SheetError;
/** Coerce a value to a boolean as `IF`/`AND` do: numbers are truthy when non-zero, "TRUE"/"FALSE" text parses. */
export declare function toBool(v: CellValue): boolean | SheetError;
/** Coerce a value to text as `&` does (numbers print with 15 significant digits). */
export declare function toText(v: CellValue): string | SheetError;
/**
 * Numbers an aggregate reads: ranges contribute their numbers only (text, booleans
 * and blanks are skipped, as in Excel); a direct argument is coerced. Returns the
 * first error met.
 */
export declare function numbersOf(args: readonly FunctionArg[]): number[] | SheetError;
/** A direct (non-range) argument's value; a range where one value is expected is `#VALUE!`, a missing one is blank. */
export declare function scalar(a: FunctionArg | undefined): CellValue;
/** Build an aggregate (SUM-like) function from what it does with the numbers its arguments hold. */
export declare const aggregate: (fn: (nums: readonly number[]) => CellValue) => SheetFunction;
/** The built-in functions, by upper-case name. Spread it into your own table to extend or override it. */
export declare const BUILTIN_FUNCTIONS: FunctionTable;
/** The functions the engine knows, for autocomplete and docs. `IF` is evaluated lazily, so it is not in the table. */
export declare const FUNCTION_NAMES: readonly string[];
/** Evaluate a parsed formula against the sheet. Never throws; problems come back as error values. */
export declare function evaluate(n: FormulaNode, ctx: EvalContext): CellValue;
//#endregion
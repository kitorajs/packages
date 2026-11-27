import { ContextReader, ContextValue } from "./context.js";
//#region src/core/when.d.ts
/** A predicate over context keys. */
export type WhenFn = (ctx: ContextReader) => boolean;
/** A `when` clause: a predicate, or a string in the grammar above. */
export type When = string | WhenFn;
declare const COMPARE_OPS: readonly ["==", "!=", "<=", ">=", "<", ">"];
type CompareOp = (typeof COMPARE_OPS)[number];
type Literal = string | number | boolean;
/** The parsed form of a `when` string. */
export type WhenNode = {
  readonly type: "key";
  readonly key: string;
} | {
  readonly type: "literal";
  readonly value: boolean;
} | {
  readonly type: "not";
  readonly operand: WhenNode;
} | {
  readonly type: "and" | "or";
  readonly operands: readonly WhenNode[];
} | {
  readonly type: "compare";
  readonly key: string;
  readonly op: CompareOp;
  readonly value: Literal;
} | {
  readonly type: "regex";
  readonly key: string;
  readonly pattern: RegExp;
} | {
  readonly type: "in";
  readonly key: string;
  readonly list: string;
  readonly negated: boolean;
};
/** A `when` string that does not parse; `position` is the character offset of the problem. */
export declare class WhenParseError extends Error {
  readonly input: string;
  readonly position: number;
  constructor(input: string, position: number, reason: string);
}
/** Parses a `when` string into its tree. Throws `WhenParseError`. */
export declare function parseWhen(input: string): WhenNode;
/** Truthiness of a context value: non-empty string, non-zero number, `true`, non-empty list. */
export declare function isTruthy(value: ContextValue): boolean;
/** Evaluates a parsed tree against context keys. */
export declare function evaluateNode(node: WhenNode, ctx: ContextReader): boolean;
/** The parsed tree of a `when` string, cached. Throws `WhenParseError`. */
export declare function compileWhen(input: string): WhenNode;
/** True when `when` holds for `ctx`; an absent clause always holds. */
export declare function evaluateWhen(when: When | undefined, ctx: ContextReader): boolean;
/** Several clauses that must all hold (`undefined` entries are skipped). */
export declare function whenAll(...clauses: readonly (When | undefined)[]): WhenFn;
/**
 * False only when the two clauses provably cannot hold together (`listFocus`
 * vs `!listFocus`, `view == 'grid'` vs `view == 'list'`). Anything it cannot
 * reason about (functions, `||`, regexes) counts as overlapping, so the
 * conflict detector errs towards reporting.
 */
export declare function whensMayOverlap(a: When | undefined, b: When | undefined): boolean;
/** The context keys a `when` clause reads, in first-seen order; `[]` for a function clause or one that does not parse (devtools list them next to their values). */
export declare function whenKeys(when: When | undefined): string[];
//#endregion
export {};
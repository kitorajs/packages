import { Expr, JsonObject } from "./types.js";
import { ModelRegistry } from "./registry.js";
//#region src/core/model/expr.d.ts
/** Everything an expression may read. Built by the runtime per evaluation site. */
export interface EvalContext {
  /** The whole value tree. */
  values: unknown;
  /** Scope prefixes, outermost first, innermost last (e.g. `["query", "query.children.2"]`). */
  scopes: readonly string[];
  /** Index of the innermost array row, for `$index`. */
  index?: number;
  /** `def.data`, read by `lookup`. */
  data: JsonObject;
  /** App context (permissions, plan, connections), read by `ctx`; never part of the values (G2). */
  context: JsonObject;
  registry: ModelRegistry;
  /** Activity oracle: false for a path hidden by its own or an ancestor's rules. */
  isActive: (path: string) => boolean;
  /** Bound element inside map/filter/sum…: its value, and its concrete path when it came from a form path. */
  element?: {
    value: unknown;
    path?: string;
  };
  /**
   * Gap M — the arguments of the named action being run (`store.run(name, { args })`), read
   * by `arg`. Set ONLY while an action's steps evaluate; `undefined` everywhere else, where
   * an `arg` read is a definition error.
   */
  args?: JsonObject;
}
/** Core operator names (closed set) plus the form extensions. Registered operators may not shadow them. */
export declare const CORE_OPERATORS: readonly ["var", "==", "===", "!=", "!==", "<", "<=", ">", ">=", "and", "or", "!", "!!", "if", "?:", "in", "+", "-", "*", "/", "%", "min", "max", "cat", "substr", "map", "filter", "reduce", "all", "some", "none", "merge", "empty", "filled", "count", "sum", "lookup", "active", "ctx", "lit", "$fn", "arg"];
/**
 * Dependency prefix of an app-context read: `{ ctx: "plan" }` depends on
 * `$ctx.plan`. `$` cannot start a form field name, so it never collides with
 * a value path; the store flushes `$ctx.<key>` when that key changes.
 */
export declare const CONTEXT_DEP_PREFIX = "$ctx";
/**
 * The app-context key a dependency string names (`"$ctx.propertyId"` → `"propertyId"`),
 * or `undefined` for a form path. Effects (`on`) and resource deps use it to tell an
 * app-context trigger from a value path (gap C).
 */
export declare function contextKeyOf(dep: string): string | undefined;
/** JSON Logic truthiness: an empty array is falsy, everything else as JS. */
export declare function truthy(v: unknown): boolean;
/** Empty for the `empty`/`filled` operators: null, undefined, "", [] or NaN (NOT false). */
export declare function isEmptyValue(v: unknown): boolean;
/**
 * Turn a scope-relative or root-absolute ref into a canonical absolute path.
 * `.x` → innermost scope + x; each extra leading dot climbs one scope; `/x` →
 * x. Plain names are returned unchanged (callers decide absolute vs element).
 */
export declare function resolveRef(ref: string, scopes: readonly string[]): string;
/** Evaluate an expression. Throws {@link FormModelError} on an unknown operator (never a silent false). */
export declare function evaluate(expr: Expr, ctx: EvalContext): unknown;
/**
 * Static dependency extraction: every path an expression may read, as written
 * (relative refs stay relative; `/x` becomes `x`).
 *
 * Inside the element expression of map/sum/count/… over a form path `P`, an
 * element ref `qty` is recorded as `P.*.qty` (a whole-element ref as `P.*`),
 * so editing an unrelated column of a 1,000-row table does not recompute a sum
 * over another column. A change that replaces or resizes `P` still overlaps
 * those patterns (it is their ancestor). Over a computed array (no path) the
 * element refs add nothing: that array's own deps already cover them.
 *
 * `element` = the wildcard base of the innermost element scope (`null` when
 * not inside one, `""` inside one whose array has no form path).
 */
export declare function collectDeps(expr: Expr, element?: string | null, out?: string[]): string[];
/** Every operator name used in `expr` that is not a core operator (for loud `fromJSON` checks). */
export declare function collectOperators(expr: Expr, out?: Set<string>): Set<string>;
//#endregion
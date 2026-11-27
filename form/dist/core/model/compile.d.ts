import { DeriveSpec, Effect, FormDef } from "./types.js";
//#region src/core/model/compile.d.ts
/** Wildcard segment matching one row index in a pattern. */
export declare const WILDCARD = "*";
/** One derived value at pattern level, in evaluation order. */
export interface CompiledDerived {
  /** Absolute target pattern (`total`, `items.*.lineTotal`, `billing`). */
  target: string;
  spec: DeriveSpec;
  /** Scope patterns of the declaring node, outermost first (for relative refs). */
  scopes: string[];
  /** Absolute dependency patterns (expr + when). */
  deps: string[];
  /** Imperative `store.derived(path, fn, { deps })` registration. */
  fn?: (values: unknown) => unknown;
}
/** One effect after compiling, with its triggers and write targets resolved to absolute patterns. */
export interface CompiledEffect {
  index: number;
  effect: Effect;
  /** Absolute trigger patterns. */
  on: string[];
  /** Absolute target patterns of its writing steps. */
  writes: string[];
}
/** A form definition compiled for the runtime: derived values in evaluation order, effects and the dependency sets. */
export interface CompiledModel {
  def: FormDef;
  /** Topologically ordered (Kahn). */
  derived: CompiledDerived[];
  effects: CompiledEffect[];
  /**
   * Patterns whose change can alter activity, requiredness or options
   * (overlap rule). `null` = unknown (templates present): every change re-walks.
   */
  ruleDeps: string[] | null;
  /**
   * Array patterns: the walk's shape changes only when the array itself (or an
   * ancestor) is replaced or resized, never on an edit inside a row — that is
   * what keeps a keystroke in a 1,000-row table off the full walk.
   */
  structDeps: string[];
}
/**
 * Do two paths/patterns overlap — equal, or one an ancestor of the other —
 * with `*` matching any single segment? This is THE dependency rule: a change
 * at `items.3.qty` affects anything depending on `items` (ancestor),
 * `items.*.qty` (match) or `items.3` (descendant change).
 */
export declare function overlaps(a: string, b: string): boolean;
/**
 * Compile a definition. `extraDerived` are imperative registrations that join
 * the same graph. Throws {@link FormModelError} on any structural error.
 */
export declare function compile(def: FormDef, extraDerived?: readonly CompiledDerived[]): CompiledModel;
//#endregion
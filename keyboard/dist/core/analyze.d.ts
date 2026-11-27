import { FindingKind, Platform } from "./vocabulary.js";
import { CompiledRule, InvalidRule } from "./keymap.js";
//#region src/core/analyze.d.ts
/** One analysis result. `rules` are the rules involved, the winner first where there is one. */
export interface Finding {
  readonly kind: FindingKind;
  readonly message: string;
  readonly rules: readonly CompiledRule[];
  /** For `invalid` findings from compilation: the rule that failed. */
  readonly invalid?: InvalidRule;
}
/**
 * Keys a web page cannot have, per platform (K36): the browser or the OS acts
 * on them before (or instead of) delivering them to the page, in a normal tab.
 * Written with `Mod` where the key is the platform's primary modifier.
 */
export declare const RESERVED_KEYS: Readonly<Record<Platform, readonly string[]>>;
/** The reserved keys of `platform`, canonical and resolved, for set lookups. */
export declare function reservedKeys(platform: Platform): ReadonlySet<string>;
/** Options for `analyzeKeymap`: the platform to resolve keys for and which extra checks to run. */
export interface AnalyzeOptions {
  /** The platform `Mod` and platform variants resolve against. */
  readonly platform: Platform;
  /** Rules that failed to compile (from `Keymap.invalid()`). */
  readonly invalid?: readonly InvalidRule[];
  /** When given, a rule whose command is not in it is `invalid` (K144). */
  readonly commandIds?: ReadonlySet<string>;
  /** Only report findings that involve one of these rules (registration-time checks of a new batch). */
  readonly only?: ReadonlySet<number>;
  /** Also report bindings that start with a screen-reader browse-mode key (K132).
   * @default false
   */
  readonly screenReader?: boolean;
}
/**
 * Analyzes the effective rules (highest priority first, as `Keymap.effective()`
 * returns them). Each pair is reported once.
 */
export declare function analyzeKeymap(rules: readonly CompiledRule[], options: AnalyzeOptions): Finding[];
//#endregion
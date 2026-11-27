//#region src/core/key-value.d.ts
/** One pair as the app stores it. `V` is the value type (a string by default; a select's id, a secret ref…). */
export interface KeyValuePair<V = string> {
  readonly key: string;
  readonly value: V;
}
/** One editor row: a pair plus a stable id that never changes while the row lives (React key, drag id, focus target). */
export interface KeyValueRow<V = string> extends KeyValuePair<V> {
  readonly id: string;
}
/** Makes a fresh row id each call. */
export type RowIdFactory = () => string;
/**
 * A counter-backed id factory. The counter lives in the returned closure, not
 * in the module, so two editors (or a server and a client render) never share
 * a sequence.
 */
export declare function createRowIdFactory(prefix?: string): RowIdFactory;
/** Says whether a value counts as empty for trimming; the default treats `""`, `null` and `undefined` as empty. */
export type EmptyValuePredicate<V> = (value: V) => boolean;
/** The default emptiness rule: an empty string, null or undefined. */
export declare function isEmptyValue(value: unknown): boolean;
/** Options shared by the row helpers. */
export interface KeyValueRules<V = string> {
  /** Keys compare case-sensitively (default true: `PATH` and `path` are different env vars). */
  readonly caseSensitive?: boolean;
  /** Drop rows whose key is blank and whose value is empty from the output (default true). */
  readonly trimEmpty?: boolean;
  /** What an empty value is (default {@link isEmptyValue}). */
  readonly isEmpty?: EmptyValuePredicate<V>;
}
/** Gives every pair a fresh id. */
export declare function toRows<V>(pairs: readonly KeyValuePair<V>[], nextId: RowIdFactory): KeyValueRow<V>[];
/**
 * Re-ids `pairs` against the rows already on screen: the row at the same index
 * keeps its id, so an external reset that only edits text does not remount
 * every input (and lose focus). New indexes get fresh ids.
 */
export declare function reconcileRows<V>(rows: readonly KeyValueRow<V>[], pairs: readonly KeyValuePair<V>[], nextId: RowIdFactory): KeyValueRow<V>[];
/** True when the row has a blank key and an empty value. */
export declare function isEmptyRow<V>(row: KeyValuePair<V>, isEmpty?: EmptyValuePredicate<V>): boolean;
/** The pairs the app sees: ids dropped and (by default) empty rows trimmed. */
export declare function toPairs<V>(rows: readonly KeyValuePair<V>[], rules?: KeyValueRules<V>): KeyValuePair<V>[];
/** Pair-list equality by key and value (`Object.is` on values). */
export declare function pairsEqual<V>(a: readonly KeyValuePair<V>[], b: readonly KeyValuePair<V>[]): boolean;
/** Inserts `row` at `index` (default the end; clamped). */
export declare function addRow<V>(rows: readonly KeyValueRow<V>[], row: KeyValueRow<V>, index?: number): KeyValueRow<V>[];
/** Inserts several rows at `index` (default the end; clamped). */
export declare function insertRows<V>(rows: readonly KeyValueRow<V>[], added: readonly KeyValueRow<V>[], index?: number): KeyValueRow<V>[];
/** Removes the row with `id`; unknown ids leave the list as it was (same reference). */
export declare function removeRow<V>(rows: readonly KeyValueRow<V>[], id: string): readonly KeyValueRow<V>[];
/** Patches the key and/or value of the row with `id`; the id never changes. */
export declare function updateRow<V>(rows: readonly KeyValueRow<V>[], id: string, patch: Partial<KeyValuePair<V>>): readonly KeyValueRow<V>[];
/** Moves the row at `from` to `to` (both clamped); out-of-range `from` is a no-op. */
export declare function moveRow<V>(rows: readonly KeyValueRow<V>[], from: number, to: number): readonly KeyValueRow<V>[];
/**
 * Ids of every row whose (non-blank, trimmed) key appears more than once. All
 * occurrences are flagged, not only the later ones, so the user sees both
 * sides of the clash.
 */
export declare function duplicateKeyIds<V>(rows: readonly KeyValueRow<V>[], rules?: Pick<KeyValueRules<V>, "caseSensitive">): ReadonlySet<string>;
/**
 * Parses `.env` text into pairs, in order. Blank lines and `#` comments are
 * skipped, `export ` is dropped, the key is everything before the first `=`
 * (trimmed). Values: `"double"` (escapes `\n \t \r \" \\`, may span lines),
 * `'single'` (literal) or bare (trimmed, a ` #` starts a comment). Lines with
 * no `=` or a blank key are ignored. Repeated keys are all kept, so the editor
 * can show the clash instead of silently dropping one.
 */
export declare function parseEnv(text: string): KeyValuePair[];
/** One `.env` line for a pair; values that need it are double-quoted with escapes. */
export declare function serializeEnvLine(pair: KeyValuePair): string;
/** `.env` text for the pairs, one line each, in order; `parseEnv` reads it back to the same pairs. */
export declare function serializeEnv(pairs: readonly KeyValuePair[]): string;
/**
 * True when pasted text should split into rows instead of landing in one key
 * input: it has a line break, or it is a single `KEY=value` line.
 */
export declare function looksLikeEnv(text: string): boolean;
/** Pairs from an object, in its key order. */
export declare function pairsFromObject<V>(object: Readonly<Record<string, V>>): KeyValuePair<V>[];
/**
 * An object from pairs; blank keys are skipped and, for repeated keys, the
 * last one wins. `Object.fromEntries` defines own properties, so a key such as
 * `__proto__` is stored as data rather than replacing the prototype.
 */
export declare function pairsToObject<V>(pairs: readonly KeyValuePair<V>[]): Record<string, V>;
//#endregion
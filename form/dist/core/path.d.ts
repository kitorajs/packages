import { PathSegment } from "./types.js";
//#region src/core/path.d.ts
/** `items[0].qty` / `items['k']` → canonical dot-index `items.0.qty` / `items.k`. */
export declare function normalizePath(path: string): string;
/** Parse a path into compiled segments (numeric segments become numbers). Cached. */
export declare function parsePath(path: string): ReadonlyArray<PathSegment>;
/**
 * Segments that would reach an object's prototype chain. Any path that crosses
 * a trust boundary (a posted form, a message from another tab) is checked with
 * {@link isSafePath} before it is written: `setIn(obj, "__proto__.x", 1)`
 * would pollute every object in the realm.
 */
export declare const UNSAFE_PATH_SEGMENTS: ReadonlySet<string>;
/** True when no segment of `path` is in {@link UNSAFE_PATH_SEGMENTS}. */
export declare function isSafePath(path: string): boolean;
/** Read the value at a path; returns undefined for any missing intermediate node. */
export declare function getIn(obj: unknown, path: string | ReadonlyArray<PathSegment>): unknown;
/**
 * Immutable set with STRUCTURAL SHARING: only nodes along the changed path get
 * new references; siblings keep identity so selectors stay cheap. Auto-vivifies
 * missing intermediates (array when the next segment is numeric, else object).
 */
export declare function setIn<T>(obj: T, path: string | ReadonlyArray<PathSegment>, value: unknown): T;
/** Immutably remove the value at a path (clones along the spine). Used to strip local/derived keys at serialize. */
export declare function deleteIn<T>(obj: T, path: string | ReadonlyArray<PathSegment>): T;
/** Structural deep equality (used for dirty/baseline diffing). */
export declare function deepEqual(a: unknown, b: unknown): boolean;
//#endregion
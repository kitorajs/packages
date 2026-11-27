//#region src/core/fractional-index.d.ts
/** Base-62 digits in ASCII order, so string order is numeric order. */
export declare const BASE_62_DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
/** Thrown for a key that is not in this format, or for `a >= b`. */
export declare class FractionalIndexError extends Error {
  readonly name = "FractionalIndexError";
}
/**
 * An order key strictly between `before` and `after` (D91). `null` means "no
 * neighbour": `keyBetween(null, null)` is the first key of an empty list,
 * `keyBetween(last, null)` appends, `keyBetween(null, first)` prepends. Throws
 * `FractionalIndexError` for a malformed key or when `before >= after`.
 * Deterministic: two peers inserting at the same gap get the same key, so a
 * CRDT should break ties by appending a peer id or by its own ordering.
 */
export declare function keyBetween(before: string | null, after: string | null): string;
/**
 * `count` ascending keys strictly between `before` and `after`, for a
 * multi-item drop (D96) or seeding a list. Splits the gap recursively so the
 * keys stay short instead of chaining one after another.
 */
export declare function keysBetween(before: string | null, after: string | null, count: number): string[];
//#endregion
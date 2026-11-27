import { Direction } from "./direction.js";
//#region src/core/rating.d.ts
/** How full one item is drawn for a given value: `full` up to the value, `half` for the item a half value ends in. */
export type RatingFill = "full" | "half" | "empty";
/** The bounds and step every rating function reads. */
export interface RatingOptions {
  /** The number of items, and so the largest value. */
  readonly max: number;
  /** Whether half steps (2.5) are values. */
  readonly allowHalf: boolean;
}
/** The smallest change of value: 0.5 with `allowHalf`, else 1. */
export declare function ratingStep(allowHalf: boolean): number;
/**
 * `value` kept inside `[0, max]` and snapped to the step (a 3.7 from outside becomes 3.5 with halves, 4 without),
 * so a controlled value that is not a step never draws an item partly or checks two radios. A non-finite value is 0.
 */
export declare function clampRating(value: number, options: RatingOptions): number;
/**
 * The 1-based item that is the checked radio for `value`: the item the value ends in (`ceil`, so 2.5 checks item 3),
 * or 0 when nothing is rated. Exactly one item is checked at a time, as the radio group pattern requires.
 */
export declare function ratingCheckedIndex(value: number): number;
/** How full item `index` (1-based) is drawn while `value` is shown (the chosen value, or the one the pointer previews). */
export declare function ratingItemFill(index: number, value: number): RatingFill;
/**
 * The value a pointer over item `index` means. `fraction` is how far along the item the pointer is from its
 * physical left edge (0 to 1); in right-to-left text the item's start is its right edge, so the fraction is mirrored.
 * Without `allowHalf` the whole item is the item's value; with it, the start half is `index - 0.5`.
 */
export declare function ratingFromPointer(index: number, fraction: number, options: RatingOptions, direction: Direction): number;
/** The keys a rating answers (`KeyboardEvent.key` values). */
export type RatingKey = "ArrowRight" | "ArrowLeft" | "ArrowUp" | "ArrowDown" | "Home" | "End";
/**
 * The value after `key`, or `null` when the key means nothing to a rating (the caller then leaves the event alone).
 * - ArrowRight / ArrowUp raise by one step, ArrowLeft / ArrowDown lower it; in right-to-left text the left and right
 *   arrows swap (the scale runs from the right), up and down never do.
 * - Home goes to the lowest rating (one step), End to `max`.
 * The value stops at the ends instead of wrapping as an APG radio group does: a rating is an ordered scale, and
 * wrapping from 5 stars to half a star on one more ArrowRight would throw the rating away (Ark's RatingGroup and
 * MUI's Rating stop too). Lowering never goes below one step from the keyboard: 0 means "not rated", which the
 * keyboard cannot choose on a radio group (no radio stands for it); `clearable` on the react part handles clearing.
 */
export declare function ratingKeyValue(key: string, value: number, options: RatingOptions, direction: Direction): number | null;
/** The values the items stand for, 1 to `max` (an empty list for a `max` under 1). */
export declare function ratingItems(max: number): number[];
//#endregion
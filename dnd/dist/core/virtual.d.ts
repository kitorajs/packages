import { Rect } from "./geometry.js";
//#region src/core/virtual.d.ts
/** A virtualized list as the engine sees it; see the file header. */
export interface VirtualPin {
  /** The list's container id: the `container` of its items' sources and targets. */
  readonly container: string;
  /** How many items the list holds, mounted or not. */
  count(): number;
  /** The id of the item at `index`; undefined outside `0 … count() - 1`. */
  idAt(index: number): string | undefined;
  /** The index of item `id`; -1 when it is not in this list. */
  indexOf(id: string): number;
  /**
   * The item's box in viewport coordinates, from the virtualizer's offsets and
   * the scroll position now (no layout read of the row); null when unknown.
   */
  rectAt(index: number): Rect | null;
  /** Scrolls so the item at `index` is in view; the virtualizer mounts it on its next render. */
  reveal(index: number): void;
  /** Keep these indexes mounted until the next call; `[]` releases them. */
  pin(indexes: readonly number[]): void;
}
/** Where an item sits in its virtual list. */
export interface VirtualPosition {
  readonly container: string;
  readonly index: number;
  readonly count: number;
}
/**
 * A virtualizer's rendered indexes plus the pinned ones, ascending and
 * without duplicates: what a range extractor returns so a pinned row stays
 * mounted wherever the window is. Indexes outside `0 … count - 1` are dropped.
 */
export declare function withPinned(rendered: readonly number[], pinned: readonly number[], count: number): number[];
//#endregion
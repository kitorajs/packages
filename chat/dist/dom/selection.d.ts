//#region src/dom/selection.d.ts
/** The fields of a DOM `Range` that `rangeOffsets` reads (a live `Range` satisfies it). */
export interface RangeLike {
  readonly startContainer: Node;
  readonly startOffset: number;
  readonly endContainer: Node;
  readonly endOffset: number;
  readonly collapsed: boolean;
}
/**
 * Character offsets of a DOM range relative to `root`'s text content, or null when the range is
 * empty or leaves `root`. Counts text nodes in document order, so it survives nested markup.
 */
export declare function rangeOffsets(root: Node, range: RangeLike): {
  readonly start: number;
  readonly end: number;
} | null;
/**
 * Offsets of the window's current selection inside `root`, plus its bounding box relative to
 * `root` (where a "Comment" button floats), or null when nothing inside `root` is selected.
 */
export declare function selectionIn(root: HTMLElement): {
  readonly start: number;
  readonly end: number;
  readonly x: number;
  readonly y: number;
} | null;
//#endregion
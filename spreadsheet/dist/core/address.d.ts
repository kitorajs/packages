//#region src/core/address.d.ts
/** A zero-based cell position. Row 0 is sheet row 1, column 0 is column A. */
export interface CellAddr {
  readonly row: number;
  readonly col: number;
}
/** An inclusive, normalised rectangle (`r0 <= r1`, `c0 <= c1`). */
export interface CellRange {
  readonly r0: number;
  readonly c0: number;
  readonly r1: number;
  readonly c1: number;
}
/**
 * The widest sheet the key scheme supports (column XFD, Excel's limit). Keys are
 * `row * MAX_COLS + col`, so they stay unique whatever column count a sheet uses and
 * never need rewriting when a sheet grows.
 */
export declare const MAX_COLS = 16384;
/** The map key of one cell. */
export declare function cellKey(row: number, col: number): number;
/** The inverse of {@link cellKey}. */
export declare function keyAddr(key: number): CellAddr;
/** Column index → letters: 0 → A, 25 → Z, 26 → AA. */
export declare function colName(col: number): string;
/** Column letters → index (case-insensitive); -1 for anything that is not letters. */
export declare function colIndex(letters: string): number;
/** `{row: 0, col: 0}` → `"A1"`. */
export declare function addrName(addr: CellAddr): string;
/** `"B3"` / `"$B$3"` → `{row: 2, col: 1}`; null when it is not a reference. */
export declare function parseAddr(text: string): CellAddr | null;
/** `"A1:C3"` or a lone `"B2"` → a normalised range; null otherwise. */
export declare function parseRange(text: string): CellRange | null;
/** The normalised range spanned by two corners. */
export declare function rangeOf(a: CellAddr, b: CellAddr): CellRange;
/** `{r0:0,c0:0,r1:2,c1:2}` → `"A1:C3"`; a single cell prints as `"A1"`. */
export declare function rangeName(range: CellRange): string;
/** Whether the cell at `row`, `col` lies inside `range` (edges included). */
export declare function inRange(range: CellRange, row: number, col: number): boolean;
/** How many rows `range` spans. */
export declare function rangeRows(range: CellRange): number;
/** How many columns `range` spans. */
export declare function rangeCols(range: CellRange): number;
/** How many cells `range` covers (rows × columns). */
export declare function rangeSize(range: CellRange): number;
/**
 * Where a pasted block of `blockRows × blockCols` cells lands on the destination range `dest`: it starts at
 * `dest`'s top-left cell, is tiled when `dest` is a whole multiple of the block in that direction (one copy
 * otherwise, so a single selected cell takes the whole block), and is clipped to a `rows × cols` sheet. The cell
 * at (`row`, `col`) in the result takes the block's cell `[(row - r0) % blockRows][(col - c0) % blockCols]`.
 * Null for an empty block. The rule Excel and Sheets follow, shared by the spreadsheet store and the datagrid.
 */
export declare function pasteTarget(dest: CellRange, blockRows: number, blockCols: number, rows: number, cols: number): CellRange | null;
/** Clamp a position into a `rows × cols` sheet. */
export declare function clampAddr(addr: CellAddr, rows: number, cols: number): CellAddr;
//#endregion
//#region src/core/masonry.d.ts
/** Viewport widths at which a responsive `columns` map switches, in CSS pixels (Tailwind's breakpoints, `min-width`). */
export declare const MASONRY_BREAKPOINTS: {
  readonly sm: 640;
  readonly md: 768;
  readonly lg: 1024;
  readonly xl: 1280;
  readonly "2xl": 1536;
};
/** A breakpoint name of a responsive `columns` map. */
export type MasonryBreakpoint = keyof typeof MASONRY_BREAKPOINTS;
/** A responsive column count: `base` below the first breakpoint, then each named breakpoint and up. */
export type MasonryColumnsMap = {
  readonly base?: number;
} & { readonly [B in MasonryBreakpoint]?: number; };
/** How the column count is chosen: a fixed number, a responsive map, or a minimum column width. */
export type MasonryColumnsSpec = {
  readonly columns: number | MasonryColumnsMap;
} | {
  readonly minColumnWidth: number;
};
/** Where one item sits: its 0-based column (0 = the inline start) and its top offset in pixels. */
export interface MasonryPlacement {
  readonly column: number;
  readonly top: number;
}
/** The result of `masonryLayout`: one placement per item in source order, the column heights and the total height. */
export interface MasonryLayout {
  readonly placements: readonly MasonryPlacement[];
  /** Each column's height including the gap after its last item (the next top offset in that column). */
  readonly columnHeights: readonly number[];
  /** The container height: the tallest column without its trailing gap; 0 with no items. */
  readonly height: number;
}
/** What `masonryLayout` reads: the item heights, the column count, the gap and the mode. */
export interface MasonryLayoutInput {
  /** Each item's measured height in pixels, in source order. */
  readonly heights: readonly number[];
  /** The column count (clamped to at least 1). */
  readonly columns: number;
  /**
   * The vertical gap between items in a column, in pixels.
   * @default 0
   */
  readonly gap?: number;
  /**
   * `true`: item i goes into column i % columns; `false`: into the shortest column so far.
   * @default false
   */
  readonly sequential?: boolean;
}
/** Places items in columns: one column and top offset per height, in source order. */
export declare function masonryLayout({ heights, columns, gap, sequential }: MasonryLayoutInput): MasonryLayout;
/**
 * The column count. A number is used as is; a responsive map takes the largest breakpoint at or
 * under the `viewport` width (else `base`, else 1), like Tailwind's `sm:` / `lg:`; a minimum column
 * width fits as many columns of at least that width as the container's `width` holds with `gap`
 * between them. Widths in CSS pixels; always at least 1.
 */
export declare function resolveMasonryColumns(spec: MasonryColumnsSpec, width: number, gap?: number, viewport?: number): number;
/** The column count before anything is measured (server render, first paint): a number as is, a map's `base`, else 1. */
export declare function initialMasonryColumns(spec: MasonryColumnsSpec): number;
//#endregion
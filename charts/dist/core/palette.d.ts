//#region src/core/palette.d.ts
/**
 * The categorical slots in their fixed order: blue, orange, aqua, yellow, magenta, green, violet, red.
 * The order is the colour-blind safety mechanism (adjacent slots stay distinguishable under the common
 * colour-vision deficiencies), so series take slots in order and are never cycled past eight.
 */
export declare const SERIES_COLORS: readonly ["var(--dkc-1)", "var(--dkc-2)", "var(--dkc-3)", "var(--dkc-4)", "var(--dkc-5)", "var(--dkc-6)", "var(--dkc-7)", "var(--dkc-8)"];
/** The number of categorical slots; a ninth series should fold into "Other" rather than reuse a colour. */
export declare const SERIES_SLOTS: 8;
/** The colour for the series at `index`; past the last slot it falls back to the muted ink, never a repeat. */
export declare function seriesColor(index: number): string;
/**
 * A sequential (one hue, light → dark) colour for a 0–1 magnitude, mixed in OKLCH between the surface-side
 * and the deep end of the ramp, so a heatmap reads lighter = less in both themes.
 */
export declare function sequentialColor(t: number): string;
/**
 * The colour seam: how a chart turns a series position or a 0–1 magnitude into a CSS colour. The default
 * reads the `--dkc-*` tokens; `createPalette` builds one from any list (a brand palette, a monochrome ramp).
 */
export interface ChartPalette {
  /** The colour of the series at `index` (its position in the series list, so hiding others never repaints it). */
  readonly series: (index: number) => string;
  /** A sequential colour for a 0–1 magnitude (heatmaps). */
  readonly sequential: (t: number) => string;
  /** How many distinct series colours exist; pies fold slices past this into "Other". */
  readonly slots: number;
  /** The colour of an "Other" slice and of series past the last slot. */
  readonly other: string;
}
/** The kit's palette on the `--dkc-*` tokens. */
export declare const DEFAULT_PALETTE: ChartPalette;
/** A palette from your own colours (any CSS colour); `sequential` defaults to mixing the first colour into the surface. */
export declare function createPalette(colors: readonly string[], options?: {
  sequential?: (t: number) => string;
  other?: string;
}): ChartPalette;
//#endregion
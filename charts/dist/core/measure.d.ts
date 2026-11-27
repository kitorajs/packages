//#region src/core/measure.d.ts
/** Font size of tick labels in pixels; the default estimate assumes it. */
export declare const TICK_FONT = 11;
/** Average advance of a tabular digit at TICK_FONT in the Geist / system sans. */
export declare const CHAR_WIDTH = 6.4;
/** The measuring seam: the pixel width the widest of `labels` needs at the tick font. */
export interface TextMeasure {
  readonly labelWidth: (labels: readonly string[]) => number;
}
/** The width a list of labels needs, estimated from their length (no DOM, so SSR lays out the same). */
export declare function labelWidth(labels: readonly string[]): number;
/** The default `TextMeasure`: the character-count estimate. */
export declare const ESTIMATE_MEASURE: TextMeasure;
/** One labelled tick: its pixel position along the axis and its text. */
export interface Tick {
  readonly position: number;
  readonly label: string;
  readonly key: string;
}
/**
 * Thins labels so they do not collide: keeps every k-th tick where k is the smallest step that leaves
 * `minGap` pixels between neighbours. The first tick always stays.
 */
export declare function thinTicks(ticks: readonly Tick[], minGap: number, axis?: "x" | "y", measure?: TextMeasure): Tick[];
//#endregion
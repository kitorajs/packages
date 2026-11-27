import { ChartFormats } from "./format.js";
import { TextMeasure } from "./measure.js";
import { ChartPalette } from "./palette.js";
//#region src/core/adapters.d.ts
/** The adapters a chart reads through: formatting, colour and text measurement. */
export interface ChartAdapters {
  readonly formats: ChartFormats;
  readonly palette: ChartPalette;
  readonly measure: TextMeasure;
}
/** The kit's defaults: Intl in the reader's locale, the `--dkc-*` palette, the character-count estimate. */
export declare const DEFAULT_ADAPTERS: ChartAdapters;
/** The defaults with `overrides` on top; `formats` merges per function, so one can swap only `number`. */
export declare function resolveAdapters(overrides?: {
  formats?: Partial<ChartFormats>;
  palette?: ChartPalette;
  measure?: TextMeasure;
}, base?: ChartAdapters): ChartAdapters;
//#endregion
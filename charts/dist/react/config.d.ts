import { ChartFormats } from "../core/format.js";
import { TextMeasure } from "../core/measure.js";
import { ChartPalette } from "../core/palette.js";
import { ChartAdapters } from "../core/adapters.js";
import { ReactNode } from "react";
//#region src/react/config.d.ts
/** What a `ChartConfigProvider` may override; anything left out comes from the provider above (or the defaults). */
export interface ChartConfig {
  /** Per-function overrides of the formats (`createIntlFormats({ locale: "de-DE" })` swaps them all). */
  readonly formats?: Partial<ChartFormats>;
  /** The colours series take by position. */
  readonly palette?: ChartPalette;
  /** Measures label text, so margins and tick thinning fit the real font. */
  readonly measure?: TextMeasure;
  /** The locale the default formats use (the runtime's when omitted); formats passed in `formats` win. */
  readonly locale?: string;
  /**
   * The IANA time zone the default formats show dates in (the system's when omitted); `"UTC"` also makes time axes tick
   * at UTC midnights. Date-only data (a day's total) belongs in UTC: build it with `Date.UTC` and set `timeZone="UTC"`.
   */
  readonly timeZone?: string;
}
/** Supplies adapters to every chart inside; nests (an inner provider overrides an outer one per seam). */
export declare function ChartConfigProvider({ formats, palette, measure, locale, timeZone, children }: ChartConfig & {
  /** The charts (and anything else) that read these adapters. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The adapters in effect here: the default formats in the locale and zone in effect, with the providers' overrides on top. */
export declare function useChartConfig(): ChartAdapters;
//#endregion
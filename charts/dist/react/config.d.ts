import { ChartFormats } from "../core/format.js";
import { TextMeasure } from "../core/measure.js";
import { ChartPalette } from "../core/palette.js";
import { ChartAdapters } from "../core/adapters.js";
import { ComponentType, ReactNode } from "react";
//#region src/react/config.d.ts
/** What a {@link ChartTextComponent} is given. */
export interface ChartTextProps {
  /** The text. */
  readonly children: ReactNode;
  /** How many lines show before the rest is cut. */
  readonly lines?: 1 | 2 | 3 | 4 | 5 | 6;
  /** The drawn element's id (the frame title's, which names the figure). */
  readonly id?: string;
  /** Classes on the drawn element. */
  readonly className?: string;
}
/**
 * Draws a text that may be cut, with the rest reachable the app's way: the frame title (cut to one line) and a bars
 * list's labels. Charts has no tooltip of its own, so it does not choose one: pass `TruncatedText` from
 * `@kitora/ui/truncate` (it follows `UIDefaultsProvider truncatedText.reveal`: Kitora's tooltip, a "show all" button or
 * nothing) or a component of your own. It must forward `id` and `className` to the element it draws.
 */
export type ChartTextComponent = ComponentType<ChartTextProps>;
/** What a `ChartConfigProvider` may override; anything left out comes from the provider above (or the defaults). */
export interface ChartConfig {
  /** Per-function overrides of the formats (`createIntlFormats({ locale: "de-DE" })` swaps them all). */
  readonly formats?: Partial<ChartFormats>;
  /** The colours series take by position. */
  readonly palette?: ChartPalette;
  /** Measures label text, so margins and tick thinning fit the real font. */
  readonly measure?: TextMeasure;
  /**
   * Draws the texts a chart cuts (the frame title, a bars list's labels), with the rest reachable the app's way:
   * `text={TruncatedText}` from `@kitora/ui/truncate`. Unset, a frame title wraps and a bars list's label is cut with
   * the browser's `title`, and charts loads no ui code.
   */
  readonly text?: ChartTextComponent;
  /** The locale the default formats use (the runtime's when omitted); formats passed in `formats` win. */
  readonly locale?: string;
  /**
   * The IANA time zone the default formats show dates in (the system's when omitted); `"UTC"` also makes time axes tick
   * at UTC midnights. Date-only data (a day's total) belongs in UTC: build it with `Date.UTC` and set `timeZone="UTC"`.
   */
  readonly timeZone?: string;
}
/** Supplies adapters to every chart inside; nests (an inner provider overrides an outer one per seam). */
export declare function ChartConfigProvider({ formats, palette, measure, text, locale, timeZone, children }: ChartConfig & {
  /** The charts (and anything else) that read these adapters. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The adapters in effect here: the default formats in the locale and zone in effect, with the providers' overrides on top. */
export declare function useChartConfig(): ChartAdapters;
/** The text component the providers above chose (`ChartConfig.text`), else undefined. */
export declare function useChartText(): ChartTextComponent | undefined;
//#endregion
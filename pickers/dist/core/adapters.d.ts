import { IsoDate, Weekday } from "./date.js";
import { NumberFormatter, commitNumber, intlNumberFormatter } from "@kitora/primitives/core";
//#region src/core/adapters.d.ts
/** Every string a calendar shows or announces. Default: {@link intlCalendarFormatter} (Intl, any locale). */
export interface CalendarFormatter {
  /** The month caption ("October 2026"). */
  readonly monthYear: (month: IsoDate, locale: string | undefined) => string;
  /** The seven column headers from `weekStart` on: a short visible label and a long accessible one. */
  readonly weekdays: (locale: string | undefined, weekStart: Weekday) => readonly {
    readonly short: string;
    readonly long: string;
  }[];
  /** The number drawn in a day cell (locale numerals by default). */
  readonly dayNumber: (day: number, locale: string | undefined) => string;
  /** The accessible name of a day button ("Thursday, October 15, 2026"). */
  readonly dayLabel: (iso: IsoDate, locale: string | undefined) => string;
}
/** The default formatter: Intl month captions, narrow weekday headers, locale numerals, full-date labels. */
export declare const intlCalendarFormatter: CalendarFormatter;
/** Where the time-zone picker gets its zones. Default: {@link intlTimeZoneSource} (the engine's IANA list). */
export interface TimeZoneSource {
  /** The IANA ids offered, in any order (the picker groups and sorts them). */
  readonly list: () => readonly string[];
  /** The zone to pin at the top as "Detected", or null for none. */
  readonly detect: () => string | null;
}
/** The default zone source: `Intl.supportedValuesOf("timeZone")` (with a fallback list) and the host's zone. */
export declare const intlTimeZoneSource: TimeZoneSource;
/** A fixed zone list, for a host that only offers its offices or its customers' regions. */
export declare function staticTimeZoneSource(zones: readonly string[], detected?: string | null): TimeZoneSource;
/**
 * Picks one colour from somewhere outside the picker: the screen (the browser's
 * EyeDropper, the default in `@kitora/pickers/dom`), an image, a brand palette
 * service. `sample` resolves to any colour string `parseColor` reads, or null
 * when the user cancelled.
 */
export interface ColorSampler {
  /** False hides the sampler button (an unsupported browser, SSR). */
  readonly isSupported: () => boolean;
  readonly sample: (signal?: AbortSignal) => Promise<string | null>;
  /** Accessible name of the button; default "Pick a colour from the screen". */
  readonly label?: string;
}
//#endregion
export { type NumberFormatter, commitNumber, intlNumberFormatter };
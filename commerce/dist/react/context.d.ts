import { Money, MoneyFormatter } from "../core/money.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/react/context.d.ts
/** The display settings every commerce part reads: the money formatter, the locale and the clock. */
export interface CommerceSettings {
  /** Formats every amount the parts show. */
  readonly formatter: MoneyFormatter;
  /** The locale for dates and times. */
  readonly locale: string | undefined;
  /** The clock, in epoch milliseconds; a test or demo can pin it. */
  readonly now: () => number;
}
/** Optional: swap the money formatter, the locale or the clock for every part below. */
export declare function CommerceProvider({ formatter, locale, now, children }: {
  /** Formats every amount; without it, `Intl.NumberFormat` in `locale`. */
  readonly formatter?: MoneyFormatter;
  /** The locale for amounts, dates and times. */
  readonly locale?: string;
  /** The clock, in epoch milliseconds; pin it in a test or demo. */
  readonly now?: () => number;
  /** The commerce parts that read these settings. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The settings from the nearest `CommerceProvider`, or the defaults (en-US, `Date.now`) without one. */
export declare function useCommerceSettings(): CommerceSettings;
/** `format(money)` with the provider's formatter. */
export declare function useMoneyFormat(): (value: Money) => string;
//#endregion
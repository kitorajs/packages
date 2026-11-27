//#region src/core/money.d.ts
/** An amount in the currency's minor unit (cents for USD, yen for JPY). Always an integer. */
export interface Money {
  readonly amount: number;
  readonly currency: string;
}
/** Formats an amount for display. Swap it through `CommerceProvider formatter`. */
export interface MoneyFormatter {
  format(value: Money): string;
}
/** How many decimal digits the currency's minor unit has: 2 for USD, 0 for JPY, 3 for KWD. */
export declare function minorDigits(currency: string): number;
/** Money from minor units (rounded to an integer). */
export declare function money(amount: number, currency: string): Money;
/** Money from a major-unit number (`fromMajor(19.99, "USD")` is 1999 cents). */
export declare function fromMajor(major: number, currency: string): Money;
/** The amount in major units, for charts and inputs. */
export declare function toMajor(value: Money): number;
/** Zero in a currency. */
export declare function zero(currency: string): Money;
/** The sum of two amounts in the same currency; throws when the currencies differ. */
export declare function add(a: Money, b: Money): Money;
/** `a` minus `b` in the same currency; throws when the currencies differ. */
export declare function subtract(a: Money, b: Money): Money;
/** Multiply by a quantity or factor, rounding half away from zero to whole minor units. */
export declare function multiply(value: Money, factor: number): Money;
/** `percent` of a value (`percentOf(m, 8.25)` is 8.25 %), rounded to whole minor units. */
export declare function percentOf(value: Money, percent: number): Money;
/** The sum of a list of amounts; zero in `currency` for an empty list. */
export declare function sum(values: readonly Money[], currency: string): Money;
/** The smaller of two amounts in the same currency. */
export declare function minMoney(a: Money, b: Money): Money;
/** Whether an amount is zero. */
export declare function isZero(value: Money): boolean;
/** The default formatter: `Intl.NumberFormat` in the given locale, currency style. */
export declare function intlMoneyFormatter(locale?: string, options?: {
  readonly compact?: boolean;
}): MoneyFormatter;
//#endregion
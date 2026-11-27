import { BaseFieldProps } from "./fields.js";
import { DateRule, IsoDate } from "@kitora/pickers/core";
//#region src/fields/date.d.ts
/**
 * Which days may be picked: the calendar blocks and explains
 * them, AND the field's model node gets a `dateRules` rule with the same data,
 * so the store and a server evaluating the definition refuse the same days
 * (`@kitora/pickers/core`'s rules, see core/catalog/date-rules.ts).
 */
export interface DateRulesProps {
  /** Earliest day (`YYYY-MM-DD`), inclusive. */
  min?: IsoDate;
  /** Latest day, inclusive. */
  max?: IsoDate;
  /** Only today or later. */
  disablePast?: boolean;
  /** Only today or earlier. */
  disableFuture?: boolean;
  /** Blocked days as data with reasons: `{ weekdays: [0, 6], reason: "Closed on weekends" }`, `{ dates }`, `{ ranges }`, `{ before }`, `{ after }`. */
  dateRules?: readonly DateRule[];
}
export type DateFieldProps = BaseFieldProps & DateRulesProps;
/**
 * Calendar date picker; the value is a `YYYY-MM-DD` string, never a `Date`, so
 * it serializes and compares without time zones. A pick commits and closes on
 * either surface (the form keeps its one-tap pick: `confirm={false}`).
 */
export declare function DateField({ name, min, max, disablePast, disableFuture, dateRules, ...rest }: DateFieldProps): import("react/jsx-runtime").JSX.Element;
/** Value of a `DateRangeField`: the two ends as `YYYY-MM-DD` strings, each unset until picked. */
export interface DateRangeValue {
  from?: string;
  to?: string;
}
/**
 * Date range picker; the value is `{ from, to }` of `YYYY-MM-DD` strings,
 * written once both ends are picked (the second pick closes the picker).
 */
export declare function DateRangeField({ name, min, max, disablePast, disableFuture, dateRules, ...rest }: DateFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion
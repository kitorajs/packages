import { IsoDate } from "./date.js";
import { DateBlock } from "./rules.js";
//#region src/core/rules-conformance.d.ts
/** A rule set as JSON: what a form definition carries in its `dateRules` args. */
export interface DateRuleSetJson {
  readonly min?: IsoDate;
  readonly max?: IsoDate;
  readonly disablePast?: boolean;
  readonly disableFuture?: boolean;
  readonly today?: IsoDate;
  readonly rules?: readonly DateRuleJson[];
}
/** One rule as JSON (the `DateRule` shapes, written out so the table needs no types beyond JSON). */
export type DateRuleJson = {
  readonly weekdays: readonly (0 | 1 | 2 | 3 | 4 | 5 | 6)[];
  readonly reason?: string;
} | {
  readonly dates: readonly (IsoDate | {
    readonly date: IsoDate;
    readonly reason?: string;
  })[];
  readonly reason?: string;
} | {
  readonly ranges: readonly {
    readonly start: IsoDate;
    readonly end: IsoDate;
    readonly reason?: string;
  }[];
  readonly reason?: string;
} | {
  readonly before: IsoDate;
  readonly reason?: string;
} | {
  readonly after: IsoDate;
  readonly reason?: string;
};
/** One case: under `set`, day `iso` answers `expect`. */
export interface DateRuleCase {
  readonly name: string;
  readonly set: DateRuleSetJson;
  readonly iso: IsoDate;
  readonly expect: DateBlock | null;
}
/** The fixed "today" of every case that reads it (a Friday). */
export declare const CONFORMANCE_TODAY: IsoDate;
/** The table (see the file header). */
export declare const DATE_RULE_CONFORMANCE: readonly DateRuleCase[];
//#endregion
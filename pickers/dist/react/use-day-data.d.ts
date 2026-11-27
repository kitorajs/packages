import { IsoDate } from "../core/date.js";
import { DayDataLoader, DayDatum } from "../core/rules.js";
import "../core/index.js";
//#region src/react/use-day-data.d.ts
/** What `useDayData` takes: the loader, the visible months, the cache key and when to fetch. */
export interface DayDataOptions {
  /** The loader; none turns the hook off (no requests, `enabled` false). */
  readonly load?: DayDataLoader;
  /** The visible months (any day in each). */
  readonly months: readonly IsoDate[];
  /** Changing it drops the cache and ignores responses still in flight; default "". */
  readonly key?: string;
  /** `always` (default) fetches the visible months at once; `attached` only while a calendar is attached (see the file header). */
  readonly fetch?: DayDataFetch;
}
/** When the hook asks for the visible months: at once, or only while a calendar is attached. */
export declare const DAY_DATA_FETCH: readonly ["always", "attached"];
/** When the hook fetches: `always` or `attached` (see `DAY_DATA_FETCH`). */
export type DayDataFetch = (typeof DAY_DATA_FETCH)[number];
/** What a calendar reads from the day data. */
export interface DayDataState {
  /** A loader was given. */
  readonly enabled: boolean;
  /** Whether the days carry labels under their numbers (taller cells); default true. A source that only marks days (the slot picker's) sets false. */
  readonly labels?: boolean;
  /** A day's data, once its month has loaded. */
  readonly get: (iso: IsoDate) => DayDatum | undefined;
  /** A visible month has no data yet. */
  readonly loading: boolean;
  /** True while `month` (any day in it) is loading. */
  readonly isLoading: (month: IsoDate) => boolean;
  /** A visible month failed to load. */
  readonly error: boolean;
  /** Asks again for every failed month. */
  readonly retry: () => void;
  /** A calendar showing this data: call on mount, call the returned function on unmount (stable across renders). */
  readonly attach: () => () => void;
}
/** The hook's answer with no loader. */
export declare const DAY_DATA_OFF: DayDataState;
/** The async day data for the visible months (see the file header). */
export declare function useDayData({ load, months, key, fetch }: DayDataOptions): DayDataState;
//#endregion
import { CalendarEvent } from "./model.js";
//#region src/core/source.d.ts
/** The range a calendar is showing: wall time in `timeZone` (start inclusive, end exclusive). */
export interface SourceRange {
  readonly start: Date;
  readonly end: Date;
  readonly timeZone: string;
}
/** Loads the events that may appear in a range. Returning extra events is fine: views clip them. */
export interface EventSource {
  /** Sync or async. `signal` aborts when the range changes before the load settles. */
  readonly load: (range: SourceRange, signal: AbortSignal) => readonly CalendarEvent[] | Promise<readonly CalendarEvent[]>;
}
/** The default source: a fixed list, returned whole (views clip to the range). */
export declare function arrayEventSource(events: readonly CalendarEvent[]): EventSource;
//#endregion
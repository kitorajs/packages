import { CalendarEvent, Occurrence } from "./model.js";
//#region src/core/occurrences.d.ts
/** The visible wall-time range and display zone events are expanded into occurrences for. */
export interface ExpandRange {
  /** Wall-time start of the visible range, in the display zone. */
  readonly start: Date;
  /** Wall-time exclusive end. */
  readonly end: Date;
  readonly timeZone: string;
}
/** Every occurrence touching the range, sorted by start then longest first. */
export declare function expandEvents(events: readonly CalendarEvent[], range: ExpandRange): Occurrence[];
/** Start ascending, then longer first, then title: the order every view lays out in. */
export declare function compareOccurrences(a: Occurrence, b: Occurrence): number;
//#endregion
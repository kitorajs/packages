import { Occurrence } from "./model.js";
//#region src/core/layout.d.ts
/** A timed occurrence clipped to one day column, in minutes since that day's midnight. */
export interface DaySegment {
  readonly occurrence: Occurrence;
  readonly startMinute: number;
  readonly endMinute: number;
  /** The occurrence continues before / after this day. */
  readonly continuesBefore: boolean;
  readonly continuesAfter: boolean;
}
/** A day segment placed in its overlap cluster: its column, the cluster's column count and how far it may stretch. */
export interface PlacedSegment extends DaySegment {
  /** Column index within its overlap cluster. */
  readonly column: number;
  /** Columns in the cluster. */
  readonly columns: number;
  /** Columns this segment may stretch across (≥ 1) because nothing sits to its right. */
  readonly span: number;
}
/** Does this occurrence belong in the all-day row rather than the time grid? */
export declare function isAllDayLike(o: Occurrence): boolean;
/** Clips timed occurrences to `day`; crossing midnight yields one segment per day. */
export declare function segmentsForDay(occurrences: readonly Occurrence[], day: Date): DaySegment[];
/**
 * Places overlapping segments side by side: clusters of transitively overlapping segments share a
 * column count, each segment takes the first free column, then stretches right over columns that
 * stay free for its whole duration. `minMinutes` is the shortest height a segment is drawn at, so
 * a 5-minute event that renders 20 minutes tall still pushes its neighbours aside.
 */
export declare function layoutDay(segments: readonly DaySegment[], minMinutes?: number): PlacedSegment[];
/** An occurrence's bar across a row of consecutive days. */
export interface RowBar {
  readonly occurrence: Occurrence;
  /** First and last day index (inclusive) in the row. */
  readonly startIndex: number;
  readonly endIndex: number;
  readonly continuesBefore: boolean;
  readonly continuesAfter: boolean;
  readonly lane: number;
}
/**
 * Packs occurrences over a row of `days` into lanes: earlier and longer bars first, each in the
 * lowest lane free for its whole span. `include` picks which occurrences the row shows.
 */
export declare function layoutRow(occurrences: readonly Occurrence[], days: readonly Date[], include?: (o: Occurrence) => boolean): {
  bars: RowBar[];
  lanes: number;
};
/** A bar on a continuous time axis (resource timeline), in minutes from the axis start. */
export interface TrackBar {
  readonly occurrence: Occurrence;
  readonly startMinute: number;
  readonly endMinute: number;
  readonly lane: number;
}
/** Packs occurrences on one continuous axis into lanes (the resource timeline's rows). */
export declare function layoutTrack(occurrences: readonly Occurrence[], axisStart: Date, axisEnd: Date): {
  bars: TrackBar[];
  lanes: number;
};
//#endregion
import { CalendarEvent, Occurrence } from "./model.js";
//#region src/core/edit.d.ts
/** How a change to one occurrence of a repeating event lands. */
export declare const EDIT_SCOPES: readonly ["occurrence", "series"];
/** How a change to a repeating event lands: on one `occurrence` or on the whole `series`. */
export type EditScope = (typeof EDIT_SCOPES)[number];
/** What the user did to an occurrence. */
export declare const CHANGE_KINDS: readonly ["move", "resize-start", "resize-end", "keyboard"];
/** What the user did to an occurrence: `move`, `resize-start`, `resize-end` or `keyboard`. */
export type ChangeKind = (typeof CHANGE_KINDS)[number];
/** One edit to an occurrence in display-zone wall time, from a drag, resize or key; `applyEventChange` folds it into stored events. */
export interface EventChange {
  readonly occurrence: Occurrence;
  readonly kind: ChangeKind;
  /** New wall-time start / exclusive end, display zone. */
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  /** Set when the change moved the event to another resource row. */
  readonly resourceId?: string;
}
/** A new range drawn on the calendar (drag to create, click an empty slot). */
export interface SlotSelection {
  readonly start: Date;
  readonly end: Date;
  readonly allDay: boolean;
  readonly resourceId?: string;
}
/**
 * Folds a change into the stored events. A one-off event is rewritten in place. For a repeating
 * event, `series` shifts the whole series by the same offset (and takes the new duration), while
 * `occurrence` adds an EXDATE to the series and adds a detached copy with id `<id>~<original ISO>`.
 */
export declare function applyEventChange(events: readonly CalendarEvent[], change: EventChange, options: {
  readonly timeZone: string;
  readonly scope?: EditScope;
}): CalendarEvent[];
/** Removes one occurrence (EXDATE) or the whole event. */
export declare function removeOccurrence(events: readonly CalendarEvent[], occurrence: Occurrence, scope?: EditScope): CalendarEvent[];
/** Shifts a wall range by whole minutes, keeping its duration. */
export declare function moveRange(start: Date, end: Date, deltaMinutes: number): {
  start: Date;
  end: Date;
};
/** Shifts a wall range by whole days, keeping wall-clock times. */
export declare function moveRangeDays(start: Date, end: Date, deltaDays: number): {
  start: Date;
  end: Date;
};
/** Drags one edge to `to`, never letting the range shrink below `minMinutes` or invert. */
export declare function resizeRange(start: Date, end: Date, edge: "start" | "end", to: Date, minMinutes: number): {
  start: Date;
  end: Date;
};
/** The range between two pointed-at slots, in either drag direction; each point is a slot start. */
export declare function rangeBetween(a: Date, b: Date, slotMinutes: number): {
  start: Date;
  end: Date;
};
/** A vertical pixel offset in a day column → snapped minute of the day. */
export declare function minuteAtOffset(offsetPx: number, pxPerMinute: number, snapMinutes: number, startMinute?: number, endMinute?: number): number;
/** Floors a minute offset to its slot, for picking the slot under the pointer. */
export declare function slotAtOffset(offsetPx: number, pxPerMinute: number, slotMinutes: number, startMinute?: number, endMinute?: number): number;
//#endregion
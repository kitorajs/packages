import { CalendarEvent, Occurrence } from "../core/model.js";
import { EditScope, EventChange } from "../core/edit.js";
import "../core/index.js";
//#region src/react/use-event-store.d.ts
/** The events, change callback, zone and edit scope {@link useEventStore} runs on. */
export interface UseEventStoreOptions {
  readonly events?: readonly CalendarEvent[];
  readonly defaultEvents?: readonly CalendarEvent[];
  readonly onEventsChange?: (events: readonly CalendarEvent[]) => void;
  /** The display zone the views' wall-time changes are in. */
  readonly timeZone: string;
  /** How an edit to one occurrence of a repeating event lands; "series" when unset. */
  readonly scope?: EditScope;
}
/** A list of events with the edits a calendar emits folded in: apply a change, remove an occurrence, add or replace events. */
export interface EventStore {
  readonly events: readonly CalendarEvent[];
  readonly apply: (change: EventChange, scope?: EditScope) => void;
  readonly remove: (occurrence: Occurrence, scope?: EditScope) => void;
  readonly add: (event: CalendarEvent) => void;
  readonly set: (events: readonly CalendarEvent[]) => void;
}
/** Holds calendar events as controlled or uncontrolled state and folds view edits (drag, resize, delete, create) into them. */
export declare function useEventStore(options: UseEventStoreOptions): EventStore;
//#endregion
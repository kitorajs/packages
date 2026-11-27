import { CalendarEvent } from "../core/model.js";
import { EventSource, SourceRange } from "../core/source.js";
import "../core/index.js";
//#region src/react/use-event-source.d.ts
/** The load states an event source can be in. */
export declare const SOURCE_STATUSES: readonly ["idle", "loading", "error"];
/** An event source's load state: `idle`, `loading` or `error`. */
export type SourceStatus = (typeof SOURCE_STATUSES)[number];
export interface EventSourceState {
  /** The events of the last finished load, kept on screen while the next range loads. */
  readonly events: readonly CalendarEvent[];
  /** Whether a load is running, failed or idle. */
  readonly status: SourceStatus;
  /** The last load's error, or `undefined`. */
  readonly error: unknown;
}
/** Loads `range` from `source`; pass `undefined` for either to load nothing. Keep `source` stable (memoise it). */
export declare function useEventSource(source: EventSource | undefined, range: SourceRange | undefined): EventSourceState;
//#endregion
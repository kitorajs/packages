import { Weekday } from "../core/time.js";
import { CalendarEvent, Occurrence } from "../core/model.js";
import { EventChange, SlotSelection } from "../core/edit.js";
import { CalendarFormatter } from "../core/format.js";
import "../core/index.js";
import { KeyboardEvent, ReactNode } from "react";
//#region src/ui/shared.d.ts
/** Class names per visual part of a view, merged after the kit's own (so they win). */
export interface CalendarViewClassNames {
  /** The view's outer element. */
  readonly root?: string;
  /** Column / day headers. */
  readonly header?: string;
  /** Every event tile or bar. */
  readonly event?: string;
  /** Added to the selected event. */
  readonly selected?: string;
}
export interface CalendarViewProps {
  /** The events to show (instants); the view expands recurrences and keeps those in its range. */
  readonly events: readonly CalendarEvent[];
  /** Wall-time anchor in the display zone. */
  readonly date: Date;
  /** IANA zone the calendar displays in; defaults to the machine's. */
  readonly timeZone?: string;
  /** BCP 47 locale for labels; the runtime's when unset. */
  readonly locale?: string;
  /** The first day of the week (0 = Sunday); Monday when unset. */
  readonly weekStartsOn?: Weekday;
  /** The selected occurrence's key (outline + aria-selected). */
  readonly selectedKey?: string;
  /** Called when an event is clicked or activated by key, with its occurrence. */
  readonly onEventClick?: (occurrence: Occurrence) => void;
  /** Drag, resize or keyboard edit finished. Fold it in with `applyEventChange`. */
  readonly onEventChange?: (change: EventChange) => void;
  /** Delete / Backspace on a focused event. */
  readonly onEventDelete?: (occurrence: Occurrence) => void;
  /** A range drawn on empty space (drag to create, or a click on a slot). */
  readonly onSelectSlot?: (selection: SlotSelection) => void;
  /** A day header or date number clicked (hosts usually switch to the day view). */
  readonly onDayClick?: (day: Date) => void;
  /** Freeze "now" (screenshots, tests). Instant. */
  readonly now?: Date;
  /** 12- or 24-hour clock; defaults to the locale's. */
  readonly hour12?: boolean;
  /** Replace the default event content (a slot: the kit keeps the tile, its drag handles and its label). */
  readonly renderEvent?: (occurrence: Occurrence) => ReactNode;
  /** Every label the view draws. Defaults to `intlFormatter({ locale, hour12 })`. */
  readonly formatter?: CalendarFormatter;
  /** Class names per part; `className` on each view is the same as `classNames.root`. */
  readonly classNames?: CalendarViewClassNames;
}
/** The formatter a view uses: the one passed in, else the Intl default for its locale and clock. */
export declare function useViewFormatter(props: Pick<CalendarViewProps, "formatter" | "locale" | "hour12">): CalendarFormatter;
/** An in-flight drag: the occurrence's key and where it would land. */
export interface DragPreview {
  readonly key: string;
  readonly start: Date;
  readonly end: Date;
  readonly resourceId?: string;
}
/** Applies a drag preview to the list the view lays out, so the dragged event re-flows live. */
export declare function withPreview(occurrences: readonly Occurrence[], preview: DragPreview | undefined): Occurrence[];
/** An occurrence's time range as text ("9:00 AM – 10:00 AM"), or "All day". */
export declare function formatTimeRange(o: Occurrence, fmt: CalendarFormatter): string;
/** Screen-reader name for an event: "Design review, 9:00 AM – 10:00 AM, Thursday, October 15". */
export declare function eventLabel(o: Occurrence, fmt: CalendarFormatter): string;
/** Keyboard step for moving a timed event: the snap; days on ←/→. */
export interface KeyboardStep {
  readonly minutes: number;
  /** Timed events move by minutes on ↑/↓; all-day and month bars only move by days. */
  readonly vertical: boolean;
}
/**
 * Alt+↑/↓ moves a timed event by the snap, Alt+Shift+↑/↓ resizes its end, Alt+←/→ moves by a day (in the reading
 * direction: Alt+← moves a day later in right-to-left text, as React Aria's calendar does),
 * Enter opens it, Delete removes it. Returns true when the key was handled.
 */
export declare function handleEventKey(e: KeyboardEvent, o: Occurrence, step: KeyboardStep, props: Pick<CalendarViewProps, "onEventChange" | "onEventClick" | "onEventDelete">): boolean;
//#endregion
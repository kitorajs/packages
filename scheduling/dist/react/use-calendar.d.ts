import { CalendarView } from "../core/model.js";
import { ViewOptions, ViewRange } from "../core/navigation.js";
import { CalendarFormatter } from "../core/format.js";
import "../core/index.js";
//#region src/react/use-calendar.d.ts
/** The view, anchor date, zone and formatting {@link useCalendar} starts from, controlled or uncontrolled. */
export interface UseCalendarOptions extends ViewOptions {
  /** The shown view (controlled, with `onViewChange`); uncontrolled from `defaultView` when omitted. */
  readonly view?: CalendarView;
  /** The view shown first when uncontrolled; the week view when unset. */
  readonly defaultView?: CalendarView;
  /** Called when the view changes, with the new view. */
  readonly onViewChange?: (view: CalendarView) => void;
  /** Wall-time anchor in the display zone. */
  readonly date?: Date;
  /** The anchor date first shown when uncontrolled; today in the display zone when unset. */
  readonly defaultDate?: Date;
  /** Called when the anchor date changes (Previous, Next, Today, a date pick), with the new date. */
  readonly onDateChange?: (date: Date) => void;
  readonly timeZone?: string;
  readonly locale?: string;
  /** Builds `title`; defaults to `intlFormatter({ locale })`. */
  readonly formatter?: CalendarFormatter;
}
export interface CalendarState {
  /** The shown view. */
  readonly view: CalendarView;
  /** The anchor date, wall time in the display zone. */
  readonly date: Date;
  /** The days the view shows for the anchor date. */
  readonly range: ViewRange;
  /** The toolbar title for the view and range ("October 2026"). */
  readonly title: string;
  /** The display time zone, an IANA name. */
  readonly timeZone: string;
  /** Switches to another view. */
  readonly setView: (view: CalendarView) => void;
  /** Moves the anchor to another date. */
  readonly setDate: (date: Date) => void;
  /** Steps back one view length (a month, a week, a day). */
  readonly prev: () => void;
  /** Steps forward one view length. */
  readonly next: () => void;
  /** Moves the anchor to today in the display zone. */
  readonly today: () => void;
}
/** Calendar navigation state, controlled or uncontrolled: the view, the anchor date, its range and title, and the Previous / Today / Next steps. */
export declare function useCalendar(options?: UseCalendarOptions): CalendarState;
//#endregion
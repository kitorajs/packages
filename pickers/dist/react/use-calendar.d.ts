import { DayCell, IsoDate, Weekday } from "../core/date.js";
import { DateRange, RangeEnd } from "../core/range.js";
import { KeyedPeriodUnit, PeriodUnit, WeekNumbering } from "../core/period.js";
import { CalendarId, CalendarSystem } from "../core/calendars.js";
import { DateBlock, DateDisabledFn, DateRule, DayDataLoader, DayDatum } from "../core/rules.js";
import { CalendarFormatter } from "../core/adapters.js";
import "../core/index.js";
import { DayDataState } from "./use-day-data.js";
import { KeyboardEvent, RefObject } from "react";
//#region src/react/use-calendar.d.ts
/** How the leading and trailing days of the neighbouring months behave (one month only). */
export type OutsideDays = "selectable" | "visible" | "hidden";
/** What the previous / next buttons page by when several months show: one month, or the whole visible block. */
export type PageBehavior = "single" | "page";
/** What every calendar mode shares. */
export interface CalendarOptionsBase {
  /** Earliest selectable day, inclusive. */
  readonly min?: IsoDate;
  /** Latest selectable day, inclusive. */
  readonly max?: IsoDate;
  /** Extra blocked days (weekends, holidays, booked slots): `true` blocks, `{ reason }` blocks and says why. */
  readonly isDateDisabled?: DateDisabledFn;
  /** Blocked days as data with reasons (`{ weekdays: [0, 6], reason }`, `{ dates }`, `{ ranges }`, `{ before }`, `{ after }`); see core/rules.ts. */
  readonly rules?: readonly DateRule[];
  /** Block every day before today. */
  readonly disablePast?: boolean;
  /** Block every day after today. */
  readonly disableFuture?: boolean;
  /** Async day data (labels such as prices, tones, blocked days with reasons), loaded per visible month; see `useDayData`. */
  readonly dayData?: DayDataLoader;
  /** Changing it drops the day data cache and ignores responses in flight (a new currency, a new filter). */
  readonly dayDataKey?: string;
  /** A day data state hosted above the calendar (`useDatePicker` passes its own, so the cache outlives the surface); wins over `dayData`. */
  readonly dayDataSource?: DayDataState;
  /** BCP 47 tag; default the browser's. Drives labels and the week start. */
  readonly locale?: string;
  /** Override the locale's first day of the week. */
  readonly weekStartsOn?: Weekday;
  /**
   * Months shown side by side.
   * @default 1
   */
  readonly numberOfMonths?: number;
  /** First visible month when uncontrolled; default the selection or today. */
  readonly defaultMonth?: IsoDate;
  /** Controlled first visible month (any day in it). */
  readonly month?: IsoDate;
  /** Called when the visible month changes (paging, keyboard, drill-down), with the new first visible month's first day. */
  readonly onMonthChange?: (month: IsoDate) => void;
  /** Focus the selected (or today's) day on mount, for popovers. */
  readonly autoFocus?: boolean;
  /** "Today" for highlighting and for the default month; default the host clock. */
  readonly today?: IsoDate;
  /**
   * Draw the leading and trailing days of the neighbouring months (one month only).
   * @default true
   */
  readonly showOutsideDays?: boolean;
  /** Outside days: `selectable` (default), `visible` (drawn, not pickable) or `hidden`. Wins over `showOutsideDays`. */
  readonly outsideDays?: OutsideDays;
  /**
   * Page by one month (`single`) or by every visible month (`page`).
   * @default "single"
   */
  readonly pageBehavior?: PageBehavior;
  /**
   * Always draw six week rows so the surface never changes height; `false` drops rows outside the month.
   * @default true
   */
  readonly fixedWeeks?: boolean;
  /**
   * Every label and announcement.
   * @default `intlCalendarFormatter`
   */
  readonly formatter?: CalendarFormatter;
  /** A second range drawn on the cells (`data-compare`): a compare period beside the selection. */
  readonly compareRange?: DateRange;
  /**
   * Range modes: let a complete range's ends be dragged by pointer and moved with Shift+Arrow.
   * @default true
   */
  readonly moveEnds?: boolean;
  /** The calendar the day modes are drawn in; default the locale's `-u-ca-` extension, else Gregorian. The value stays ISO Gregorian. */
  readonly calendar?: CalendarId;
  /** A week-number column: `true` or `"iso"` for ISO 8601 weeks, `"locale"` for the locale's week-of-year; default none. */
  readonly weekNumbers?: boolean | WeekNumbering;
}
/** Why a range-valued calendar changed: a pick (a click, Enter) or a moved end (a drag, Shift+Arrow). */
export interface CalendarChangeDetails {
  readonly reason: "select" | "move-end";
}
/** Options for a calendar that picks one day. */
export interface SingleCalendarOptions extends CalendarOptionsBase {
  /** Picks one day. */
  readonly mode?: "single";
  /** Controlled day; `null` is "nothing picked". Leave undefined for an uncontrolled calendar. */
  readonly value?: IsoDate | null;
  /** The day picked at first when uncontrolled; `null` for none. */
  readonly defaultValue?: IsoDate | null;
  /** Called when a day is picked, with that day. */
  readonly onChange?: (value: IsoDate) => void;
}
/** Options for a calendar that toggles any number of separate days. */
export interface MultipleCalendarOptions extends CalendarOptionsBase {
  /** Toggles separate days on and off. */
  readonly mode: "multiple";
  /** Controlled picked days. Leave undefined for an uncontrolled calendar. */
  readonly value?: readonly IsoDate[];
  /** The days picked at first when uncontrolled. */
  readonly defaultValue?: readonly IsoDate[];
  /** Called when a day is toggled, with every picked day. */
  readonly onChange?: (value: IsoDate[]) => void;
  /** Cap on how many days may be picked; further clicks are ignored. */
  readonly maxSelected?: number;
}
/** Options for a calendar that picks a range of days with two clicks. */
export interface RangeCalendarOptions extends CalendarOptionsBase {
  /** Picks a start day, then an end day. */
  readonly mode: "range";
  /** Controlled range; `end` is null between the two clicks. Leave undefined for an uncontrolled calendar. */
  readonly value?: DateRange;
  /** The range picked at first when uncontrolled. */
  readonly defaultValue?: DateRange;
  /** Called on every click (`end` is null after the first) and on every moved end. */
  readonly onChange?: (value: DateRange, details?: CalendarChangeDetails) => void;
  /**
   * Allow a range to span a disabled day; when false the second click is refused.
   * @default false
   */
  readonly allowDisabledInRange?: boolean;
}
/** The modes that select whole periods: one week, month, quarter or year, or a range of them. */
export declare const PERIOD_CALENDAR_MODES: readonly ["week", "week-range", "month", "month-range", "quarter", "quarter-range", "year", "year-range"];
/** One of the period modes: `week`, `month`, `quarter`, `year`, or their `-range` forms. */
export type PeriodCalendarMode = (typeof PERIOD_CALENDAR_MODES)[number];
/** Options for a calendar that picks whole periods (weeks, months, quarters, years), one or a range of them. */
export interface PeriodCalendarOptions extends CalendarOptionsBase {
  /** The period unit picked, alone or as a `-range`. */
  readonly mode: PeriodCalendarMode;
  /** The selected period(s) as days: first day of the first period to last day of the last; `end` null between range clicks. */
  readonly value?: DateRange;
  /** The selected period(s) at first when uncontrolled, as days. */
  readonly defaultValue?: DateRange;
  /** Called on every period click and every moved end, with the selection as days and why it changed. */
  readonly onChange?: (value: DateRange, details?: CalendarChangeDetails) => void;
}
/** The options of `useCalendar`, one shape per mode (`mode` tells them apart). */
export type CalendarOptions = SingleCalendarOptions | MultipleCalendarOptions | RangeCalendarOptions | PeriodCalendarOptions;
/** Every calendar mode: `single`, `multiple`, `range`, or a period mode. */
export type CalendarMode = NonNullable<CalendarOptions["mode"]>;
/** The calendar's drill level: days of a month, months or quarters of a year, or a page of years. */
export type CalendarView = "days" | "months" | "quarters" | "years";
/** The views drawn as a grid of period buttons. */
export type CalendarPeriodView = Exclude<CalendarView, "days">;
/** What one cell stands for in each mode. */
export declare function calendarModeUnit(mode: CalendarMode): PeriodUnit;
/** True for the modes whose clicks build a range (`range` and every `-range` mode). */
export declare const isRangeCalendarMode: (mode: CalendarMode) => boolean;
/** The view a mode opens on: days for day and week modes, else its period grid. */
export declare function calendarBaseView(mode: CalendarMode): CalendarView;
/** The unit each period grid's cells stand for. */
export declare const PERIOD_VIEW_UNIT: Readonly<Record<CalendarPeriodView, KeyedPeriodUnit>>;
/** Cells per row of each period grid (quarters sit in one row). */
export declare const PERIOD_VIEW_COLUMNS: Readonly<Record<CalendarPeriodView, number>>;
/** Years on one page of the years grid. */
export declare const YEARS_PER_PAGE = 12;
/** Everything a day cell needs to draw itself; also emitted as `data-*` attributes by the styled parts. */
export interface CalendarDayState {
  /** The day as an ISO date. */
  readonly iso: IsoDate;
  /** The day of the month shown in the cell (in the calendar drawn). */
  readonly day: number;
  /** Whether the day belongs to the month its grid draws (false for outside days). */
  readonly inMonth: boolean;
  /** An outside day the calendar does not draw (several months, or outside days hidden). */
  readonly hidden: boolean;
  /** Whether the day is picked (or inside a picked period). */
  readonly selected: boolean;
  /** Whether the day is blocked and cannot be picked. */
  readonly disabled: boolean;
  /** Whether the day is today. */
  readonly today: boolean;
  /** The roving tab stop. */
  readonly focused: boolean;
  /** Inside the (previewed) range, ends included. */
  readonly inRange: boolean;
  /** Whether the day is the first day of the (previewed) range. */
  readonly rangeStart: boolean;
  /** Whether the day is the last day of the (previewed) range. */
  readonly rangeEnd: boolean;
  /** Inside `compareRange`. */
  readonly inCompare: boolean;
  /** In the week the pointer is over (`week` mode, Mantine's `data-week-hovered`): the row a click would pick. */
  readonly weekHovered: boolean;
  /** An end of a complete range that a pointer can drag (range modes with `moveEnds`). */
  readonly draggable: boolean;
  /** Why the day is blocked (the first matching rule), or null when it may be picked. */
  readonly block: DateBlock | null;
  /** The day's async data (label, tone), once its month has loaded. */
  readonly datum: DayDatum | undefined;
  /** The day's month is still loading its day data. */
  readonly loading: boolean;
  /** A weekend day of the locale (week info). */
  readonly weekend: boolean;
}
/** One cell of a period grid (a month, a quarter or a year). */
export interface CalendarPeriodState {
  /** The period's value string: `2026-11`, `2026-Q4` or `2026`. */
  readonly key: string;
  /** The period's first day. */
  readonly start: IsoDate;
  /** The period's last day. */
  readonly end: IsoDate;
  /** In the mode's own grid: an end of the selection. In a drill-up grid: holds the visible month. */
  readonly selected: boolean;
  /** Whether the period lies inside the (previewed) selected range, ends included. */
  readonly inRange: boolean;
  /** Whether the period is the first of the (previewed) selected range. */
  readonly rangeStart: boolean;
  /** Whether the period is the last of the (previewed) selected range. */
  readonly rangeEnd: boolean;
  /** Wholly outside `min` / `max`. */
  readonly disabled: boolean;
  /** Holds today. */
  readonly current: boolean;
  /** The roving tab stop. */
  readonly focused: boolean;
  /** Wholly inside `compareRange`. */
  readonly inCompare: boolean;
  /** Why the period is blocked when every day in it is (its first day's block), else null. */
  readonly block: DateBlock | null;
}
/** A refused pick: the day (or period cell's first day) a click or Enter tried, why, and a count so the same refusal twice is spoken twice. */
export interface CalendarRefusal {
  readonly iso: IsoDate;
  /** The view it happened in: a day on the day grid, or a period cell. */
  readonly view: CalendarView;
  readonly block: DateBlock;
  readonly count: number;
}
/** Every value any mode holds (a day, a list of days, or a day range); narrowed per mode by the guards below. */
export type CalendarValue = IsoDate | null | readonly IsoDate[] | DateRange;
/** A calendar value as one day (null for any other shape). */
export declare const asSingle: (v: CalendarValue) => IsoDate | null;
/** A calendar value as a list of days (empty for any other shape). */
export declare const asMultiple: (v: CalendarValue) => readonly IsoDate[];
/** A calendar value as a day range (empty for any other shape). */
export declare const asRange: (v: CalendarValue) => DateRange;
/** The first date a calendar value holds (a single date, a range's start, the first of a list), or null when it holds none. */
export declare function firstPick(v: CalendarValue): IsoDate | null;
/** What `useCalendar` returns: the calendar's state and the handlers its parts call. */
export interface CalendarState {
  /** The mode the calendar selects in. */
  readonly mode: CalendarMode;
  /** What one selectable cell stands for in this mode. */
  readonly unit: PeriodUnit;
  /** The view this mode selects in (days for day and week modes). */
  readonly baseView: CalendarView;
  /** The locale every label is formatted in, with the calendar pinned (`fa-IR-u-ca-gregory`; the caller's own locale when it already formats in that calendar). */
  readonly locale: string | undefined;
  /** The calendar the day grid and its drill views are drawn in (Gregorian in the month, quarter and year modes). */
  readonly calendar: CalendarSystem;
  /** Every label and announcement. */
  readonly formatter: CalendarFormatter;
  /** The first day of the week (`weekStartsOn`, else the locale's). */
  readonly weekStart: Weekday;
  /** The locale's weekend days (week info), for the column tint. */
  readonly weekend: readonly Weekday[];
  /** The week-number column's numbering, or null for none. */
  readonly weekNumbering: WeekNumbering | null;
  /** A week row's number (by its first day), or null without `weekNumbers`. */
  readonly weekNumber: (rowStart: IsoDate) => number | null;
  /** The day treated as today. */
  readonly today: IsoDate;
  /** How many months show side by side. */
  readonly numberOfMonths: number;
  /** Earliest selectable day, inclusive. */
  readonly min: IsoDate | undefined;
  /** Latest selectable day, inclusive. */
  readonly max: IsoDate | undefined;
  /** First visible month (its first day: `YYYY-MM-01` in Gregorian, e.g. `2026-10-23` for Aban 1405 in Persian). */
  readonly month: IsoDate;
  /** Every visible month, first to last. */
  readonly months: readonly IsoDate[];
  /** Shows the month holding `month` first (reported through `onMonthChange`). */
  readonly setMonth: (month: IsoDate) => void;
  /** The drill level shown: days, months, quarters or years. */
  readonly view: CalendarView;
  /** Changes the view; drilling up moves the focus into the visible month and focuses the grid it opens. */
  readonly setView: (view: CalendarView) => void;
  /** The selection as data: a day, a list or a range (period modes hold whole periods as day ranges). */
  readonly value: CalendarValue;
  /** The roving focused day (the grid's tab stop). */
  readonly focused: IsoDate;
  /** Moves the roving focus (and the visible months, when it leaves them); DOM focus follows. */
  readonly moveFocus: (iso: IsoDate) => void;
  /** Sets the roving focused day without moving the visible months or DOM focus (a cell's own focus event). */
  readonly setFocused: (iso: IsoDate) => void;
  /** Sets the day under the pointer, for the range preview and the blocked-day reason; `null` when the pointer leaves. */
  readonly setHover: (iso: IsoDate | null) => void;
  /** Whether a day is blocked by any rule. */
  readonly isDisabled: (iso: IsoDate) => boolean;
  /** A day's first block under every rule (see the file header), or null. */
  readonly blockOf: (iso: IsoDate) => DateBlock | null;
  /** Anything beyond `min` / `max` can block a day (rules, past / future, `isDateDisabled`, day data): the styled calendar shows a reason line. */
  readonly hasRules: boolean;
  /** The async day data (off without a loader). */
  readonly dayData: DayDataState;
  /** The last refused pick, or null. */
  readonly refusal: CalendarRefusal | null;
  /** The blocked day under the pointer (null when the pointer is elsewhere or on an open day). */
  readonly pointerDay: IsoDate | null;
  /** Selects (or toggles, or extends, or picks the period around) a day by the mode's rules; ignores disabled days. */
  readonly select: (iso: IsoDate) => void;
  /** Whether the previous button may page back (not past `min`). */
  readonly canPrev: boolean;
  /** Whether the next button may page on (not past `max`). */
  readonly canNext: boolean;
  /** Pages back by a month, or by the visible block with `pageBehavior: "page"`. */
  readonly prev: () => void;
  /** Pages on by a month, or by the visible block with `pageBehavior: "page"`. */
  readonly next: () => void;
  /** The day rows of `month` (6 × 7 cells, or only the month's rows without fixed weeks). */
  readonly weeks: (month: IsoDate) => readonly (readonly DayCell[])[];
  /** Everything one day cell needs to draw itself. */
  readonly dayState: (cell: DayCell) => CalendarDayState;
  /** The cells of a period grid: the page around the focused day. */
  readonly periods: (view: CalendarPeriodView) => readonly CalendarPeriodState[];
  /** Picks a period cell: selects it in the mode's own grid, drills down one level elsewhere. */
  readonly pickPeriod: (view: CalendarPeriodView, cell: CalendarPeriodState) => void;
  /** Moves the roving focus onto a period cell without moving DOM focus (the cell's own focus event). */
  readonly focusPeriod: (cell: CalendarPeriodState) => void;
  /** Pages a period grid back (-1) or on (1): a year for months and quarters, twelve years for years. */
  readonly pagePeriods: (view: CalendarPeriodView, direction: -1 | 1) => void;
  /** Picks a Gregorian month in the months view (`YYYY-MM`) and drills back down to days. */
  readonly pickMonth: (ym: string) => void;
  /** Picks a Gregorian year in the years view and drills down to months (quarters in quarter modes). */
  readonly pickYear: (year: number) => void;
  /** The `data-period` key of a period cell holding `iso` in a period view (`2026-11`, or `persian:1405-08` in a Persian calendar). */
  readonly periodKeyOf: (view: CalendarPeriodView, iso: IsoDate) => string;
  /** The day grid's keyboard map (see the file header). */
  readonly onGridKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  /** The period grids' keyboard map (the grid the current view draws). */
  readonly onPeriodKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  /** Attach to the element that contains the day buttons (for focus moves and the RTL probe). */
  readonly rootRef: RefObject<HTMLDivElement | null>;
  /** The end a pointer is dragging, or null. */
  readonly dragging: RangeEnd | null;
  /** Starts dragging the range end on `iso` (a pointer pressed on it); false when `iso` is not a draggable end. */
  readonly beginDrag: (iso: IsoDate) => boolean;
  /** Moves the dragged end over `iso` (the band follows); ignored on a disabled day or a refused range. */
  readonly dragTo: (iso: IsoDate) => void;
  /** Ends the drag: commits the moved range (`reason: "move-end"`) when it moved. */
  readonly endDrag: () => void;
  /** True for the click a finished drag sends to the cell it began on (a touch drag), so the click is not a pick. */
  readonly isDragClick: (iso: IsoDate) => boolean;
}
/** The headless calendar (see file header). */
export declare function useCalendar(options: CalendarOptions): CalendarState;
/**
 * What a day button does, as functions whose identity never changes and which always reach the latest
 * calendar state (`useStableCallback`). A day cell that took the state's own closures would get new ones on
 * every render and could never skip one: the styled `Calendar` memoises its day cells on these, so a hover
 * that moves the range preview re-renders only the days entering or leaving the band.
 */
export interface CalendarDayEvents {
  /** A click: a pick, unless it is the click a touch drag sends to the cell it began on. */
  readonly click: (iso: IsoDate) => void;
  readonly focus: (iso: IsoDate) => void;
  readonly hover: (iso: IsoDate) => void;
  /** A press on a draggable range end starts the drag. */
  readonly beginDrag: (iso: IsoDate) => void;
}
/** The stable day-button handlers of `state` (see {@link CalendarDayEvents}); never call them during render. */
export declare function useCalendarDayEvents(state: CalendarState): CalendarDayEvents;
//#endregion
import { IsoDate, Weekday } from "../core/date.js";
import { DateRange } from "../core/range.js";
import { IsoQuarter, IsoWeekId, WeekNumbering } from "../core/period.js";
import { DateBlock } from "../core/rules.js";
import "../core/index.js";
import { CalendarDayEvents, CalendarDayState, CalendarState, MultipleCalendarOptions, PeriodCalendarOptions, RangeCalendarOptions, SingleCalendarOptions } from "../react/use-calendar.js";
import "../react/index.js";
import { PickersMessages } from "./messages.js";
import { ReactNode } from "react";
//#region src/ui/calendar.d.ts
/** Every styled part of a calendar, for `classNames`. */
export type CalendarPart = "root" | "months" | "month" | "header" | "caption" | "nav" | "grid" | "weekdays" | "weekday" | "week" | "weekNumber" | "cell" | "day" | "periodGrid" | "period" | "reason";
/** Extra classes per calendar part, merged after each part's own classes. */
export type CalendarClassNames = Partial<Readonly<Record<CalendarPart, string>>>;
/** Styling and slots the root shares with every part. */
interface CalendarStyleProps {
  /** Extra classes for the root element. */
  readonly className?: string;
  /** One class per part (merged after the part's own classes). */
  readonly classNames?: CalendarClassNames;
  /** Per-day decoration under the number (dots for events, prices…). */
  readonly renderDay?: (iso: IsoDate) => ReactNode;
  /** Accessible name for the calendar. */
  readonly "aria-label"?: string;
}
export type SingleCalendarProps = SingleCalendarOptions & CalendarStyleProps;
export type MultipleCalendarProps = MultipleCalendarOptions & CalendarStyleProps;
export type RangeCalendarProps = RangeCalendarOptions & CalendarStyleProps;
export type PeriodCalendarProps = PeriodCalendarOptions & CalendarStyleProps;
export type CalendarProps = SingleCalendarProps | MultipleCalendarProps | RangeCalendarProps | PeriodCalendarProps;
/** Kept for hosts that typed the shared props by this name. */
export type CalendarBaseProps = CalendarStyleProps;
interface CalendarContextValue {
  readonly state: CalendarState;
  readonly classNames: CalendarClassNames;
  readonly renderDay?: (iso: IsoDate) => ReactNode;
  /** Prefix of the ids the blocked days' hidden reasons carry. */
  readonly idBase: string;
  /** The day buttons' handlers, stable for the calendar's life (so a memoised day cell is not re-rendered by new closures). */
  readonly dayEvents: CalendarDayEvents;
}
/** The words for a block: the rule's own reason, else the catalog's message for its code (`min` / `max` name the bound). */
export declare function dateBlockText(block: DateBlock, msg: PickersMessages, bounds?: {
  readonly min?: IsoDate;
  readonly max?: IsoDate;
  readonly locale?: string;
}): string;
/** The calendar state from the nearest `Calendar.Root`; throws outside one so a misplaced part fails loudly. */
export declare function useCalendarContext(): CalendarContextValue;
export type CalendarRootProps = CalendarProps & {
  /** The calendar parts (`Calendar.Header`, `Calendar.Grid`…) that read this root's state. */
  readonly children: ReactNode;
};
/** Owns the calendar state and provides it to the parts. */
declare function CalendarRoot({ className, classNames, renderDay, children, "aria-label": ariaLabel, ...options }: CalendarRootProps): import("react/jsx-runtime").JSX.Element;
/** Repeats its children once per visible month (in the days view only). */
declare function CalendarMonths({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The caption row. */
declare function CalendarHeader({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
interface NavProps {
  readonly className?: string;
  readonly label?: string;
  /** Icon or text; default a chevron that flips under RTL. */
  readonly children?: ReactNode;
}
/** Previous month. Inside `Months` it shows on the first month only (a spacer elsewhere). */
declare function CalendarPrevButton({ className, label, children }: NavProps): import("react/jsx-runtime").JSX.Element;
/** Next month. Inside `Months` it shows on the last month only (a spacer elsewhere). */
declare function CalendarNextButton({ className, label, children }: NavProps): import("react/jsx-runtime").JSX.Element;
/** The month caption; a button that drills up to the month grid unless `drill={false}`. */
declare function CalendarCaption({ className, drill }: {
  readonly className?: string;
  readonly drill?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The weekday header row (with the week-number column's header in front when `weekNumbers` is on). */
declare function CalendarWeekdays({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Extra `data-*` attributes a host puts on a day button (the slot picker's `data-available`). */
export type CalendarDayDataAttributes = {
  readonly [attribute: `data-${string}`]: string | boolean | undefined;
};
export interface CalendarDayProps {
  /** The day to draw, from the grid's render prop or `state.weeks`. */
  readonly day: CalendarDayState;
  /** Extra classes for the day button. */
  readonly className?: string;
  /** Decoration under the number; default the root's `renderDay`. */
  readonly children?: ReactNode;
  /** Extra `data-*` attributes for the button, set after the day's own state flags. */
  readonly attributes?: CalendarDayDataAttributes;
}
/** One day button: selection, focus and hover wiring included. */
declare function CalendarDay({ day: d, className, children, attributes }: CalendarDayProps): import("react/jsx-runtime").JSX.Element;
export interface CalendarGridProps {
  /** Extra classes for the grid element. */
  readonly className?: string;
  /** Draw the weekday header row; default true. */
  readonly weekdays?: boolean;
  /** Render prop for each drawn day; default `<Calendar.Day day={day} />`. */
  readonly children?: (day: CalendarDayState) => ReactNode;
}
/** The day grid of one month (the enclosing `Months` entry, else the first visible month). */
declare function CalendarGrid({ className, weekdays, children }: CalendarGridProps): import("react/jsx-runtime").JSX.Element;
export interface CalendarPeriodViewProps {
  /** Extra classes for the period grid. */
  readonly className?: string;
  /** Draw the month and quarter grids' year caption as a button that drills up to the years; default true. */
  readonly drill?: boolean;
  /** Replaces the caption's own drill (the standalone `MonthGrid`'s `onYearClick`); makes the caption a button. */
  readonly onCaptionClick?: () => void;
}
/** The month grid: the caption's drill-up from days, and the selecting grid of the month modes. */
declare function CalendarMonthView(props: CalendarPeriodViewProps): import("react/jsx-runtime").JSX.Element;
/** The quarter grid: the selecting grid of the quarter modes. */
declare function CalendarQuarterView(props: CalendarPeriodViewProps): import("react/jsx-runtime").JSX.Element;
/** The page of twelve years the month and quarter grids drill up to; the selecting grid of the year modes. */
declare function CalendarYearView({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The reason line under the grid (see the file header): the focused or hovered
 * blocked day (or period) and why, a failed day data load with Retry, and a
 * polite live region that speaks a refused pick. The visible line shows only
 * when something beyond `min` / `max` can block a day or day data is loading;
 * the live region is always there, so a refusal is spoken in every calendar.
 */
declare function CalendarReason({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The ready-made calendar, composed only from the public parts (see file header). It opens on the view its mode selects in. */
declare function CalendarPreset(props: CalendarProps): import("react/jsx-runtime").JSX.Element;
/** A calendar in every mode (days, weeks, months, quarters, years; one, several or a range), plus its parts for composing your own. */
export declare const Calendar: typeof CalendarPreset & {
  Root: typeof CalendarRoot;
  Months: typeof CalendarMonths;
  Header: typeof CalendarHeader;
  PrevButton: typeof CalendarPrevButton;
  NextButton: typeof CalendarNextButton;
  Caption: typeof CalendarCaption;
  Weekdays: typeof CalendarWeekdays;
  Grid: typeof CalendarGrid;
  Day: typeof CalendarDay;
  MonthView: typeof CalendarMonthView;
  QuarterView: typeof CalendarQuarterView;
  YearView: typeof CalendarYearView;
  Reason: typeof CalendarReason;
};
export interface MonthGridProps {
  /** Controlled month, `YYYY-MM` (null = none); its year is the one shown first. Leave undefined for uncontrolled. */
  readonly value?: string | null;
  /**
   * Initial month, `YYYY-MM`, when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: string | null;
  /** Called when a month is picked, with it as `YYYY-MM`. */
  readonly onChange?: (month: string) => void;
  /** BCP 47 locale for the month names; default the host's. */
  readonly locale?: string;
  /** Earliest month (any day in it, or `YYYY-MM`). */
  readonly min?: IsoDate;
  /** Latest month (any day in it, or `YYYY-MM`). */
  readonly max?: IsoDate;
  /** Clicking the year caption. Without it the caption is static. */
  readonly onYearClick?: () => void;
  /** Whether to focus the selected (or current) month on mount. */
  readonly autoFocus?: boolean;
  /**
   * "This month" for highlighting, from the host clock unless given.
   * @default today in the time zone in effect (`useCalendar`'s)
   */
  readonly today?: IsoDate;
  /** Extra classes for the month grid. */
  readonly className?: string;
}
/** Twelve months of one year in a 3×4 grid, with year paging: `Calendar` in month mode showing only its month grid. */
export declare function MonthGrid({ value, defaultValue, onChange, locale, min, max, onYearClick, autoFocus, today, className }: MonthGridProps): import("react/jsx-runtime").JSX.Element;
export interface YearGridProps {
  /** Controlled year (null = none); leave undefined for uncontrolled. */
  readonly value?: number | null;
  /**
   * Initial year when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: number | null;
  /** Called when a year is picked, with it. */
  readonly onChange?: (year: number) => void;
  /** Earliest selectable year. */
  readonly min?: number;
  /** Latest selectable year. */
  readonly max?: number;
  /** BCP 47 locale for the year numbers; default the host's. */
  readonly locale?: string;
  /** Whether to focus the selected (or current) year on mount. */
  readonly autoFocus?: boolean;
  /**
   * "This year" for highlighting (any day in it), from the host clock unless given.
   * @default today in the time zone in effect (`useCalendar`'s)
   */
  readonly today?: IsoDate;
  /** Extra classes for the year grid. */
  readonly className?: string;
}
/** A page of twelve years in a 3×4 grid: `Calendar` in year mode showing only its year grid. */
export declare function YearGrid({ value, defaultValue, onChange, min, max, locale, autoFocus, today, className }: YearGridProps): import("react/jsx-runtime").JSX.Element;
export interface WeekGridProps {
  /** Controlled week, as its days `{ start, end }` (null = none); leave undefined for uncontrolled. */
  readonly value?: DateRange | null;
  /**
   * Initial week when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: DateRange | null;
  /** Called when a week is picked, with its days and its ISO week id (`2026-W46`). */
  readonly onChange?: (week: DateRange, details: {
    readonly isoWeek: IsoWeekId;
  }) => void;
  /** BCP 47 locale for the names and, unless `weekStartsOn` is given, the first day of the week; default the host's. */
  readonly locale?: string;
  /** First day of the week (0 = Sunday); default the locale's. */
  readonly weekStartsOn?: Weekday;
  /**
   * Draw the week-number column.
   * @default true
   */
  readonly weekNumbers?: boolean;
  /**
   * How the week rows are numbered: ISO 8601 weeks or the locale's week-of-year.
   * @default "iso"
   */
  readonly weekNumbering?: WeekNumbering;
  /** Earliest selectable day. */
  readonly min?: IsoDate;
  /** Latest selectable day. */
  readonly max?: IsoDate;
  /**
   * "Today" for highlighting and the first month shown, from the host clock unless given.
   * @default today in the time zone in effect (`useCalendar`'s)
   */
  readonly today?: IsoDate;
  /** Whether to focus the selected (or today's) day on mount. */
  readonly autoFocus?: boolean;
  /** Accessible name for the calendar. */
  readonly "aria-label"?: string;
  /** Extra classes for the calendar root. */
  readonly className?: string;
}
/**
 * A month of weeks with week numbers: `Calendar` in week mode. A click (or Enter) on any day picks its whole week, and
 * hovering a day bands its row; the caption drills up to months and years as in the day calendar.
 */
export declare function WeekGrid({ value, defaultValue, onChange, locale, weekStartsOn, weekNumbers, weekNumbering, min, max, today, autoFocus, "aria-label": ariaLabel, className }: WeekGridProps): import("react/jsx-runtime").JSX.Element;
export interface QuarterGridProps {
  /** Controlled quarter, `YYYY-Qn` (null = none); its year is the one shown first. Leave undefined for uncontrolled. */
  readonly value?: IsoQuarter | null;
  /**
   * Initial quarter, `YYYY-Qn`, when uncontrolled (null = none).
   * @default null
   */
  readonly defaultValue?: IsoQuarter | null;
  /** Called when a quarter is picked, with it as `YYYY-Qn`. */
  readonly onChange?: (quarter: IsoQuarter) => void;
  /** BCP 47 locale for the year and quarter names; default the host's. */
  readonly locale?: string;
  /** Earliest quarter (any day in it). */
  readonly min?: IsoDate;
  /** Latest quarter (any day in it). */
  readonly max?: IsoDate;
  /** Clicking the year caption. Without it the caption is static. */
  readonly onYearClick?: () => void;
  /** Whether to focus the selected (or current) quarter on mount. */
  readonly autoFocus?: boolean;
  /**
   * "This quarter" for highlighting, from the host clock unless given.
   * @default today in the time zone in effect (`useCalendar`'s)
   */
  readonly today?: IsoDate;
  /** Extra classes for the quarter grid. */
  readonly className?: string;
}
/** The four quarters of one year in one row, with year paging: `Calendar` in quarter mode showing only its quarter grid. */
export declare function QuarterGrid({ value, defaultValue, onChange, locale, min, max, onYearClick, autoFocus, today, className }: QuarterGridProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};
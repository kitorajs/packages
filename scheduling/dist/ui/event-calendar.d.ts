import { CalendarViewClassNames } from "./shared.js";
import { EventCalendarNext, EventCalendarPrev, EventCalendarRoot, EventCalendarRootProps, EventCalendarStep, EventCalendarTitle, EventCalendarToday, EventCalendarToolbarPart, EventCalendarViewPart, EventCalendarViewSwitcher } from "./calendar.js";
import { ReactNode } from "react";
//#region src/ui/event-calendar.d.ts
/** Class names per part of the `EventCalendar` preset: the toolbar, the body and the views' own parts. */
export interface EventCalendarClassNames extends CalendarViewClassNames {
  readonly toolbar?: string;
  readonly body?: string;
}
export interface EventCalendarProps extends Omit<EventCalendarRootProps, "children" | "classNames"> {
  /** Controls placed in the toolbar before the view switcher. */
  readonly toolbarExtra?: ReactNode;
  /** Whether to hide the toolbar row (Today, Previous / Next, title, view switcher). */
  readonly hideToolbar?: boolean;
  /** Class names per part: the toolbar, the body, and the views' own parts. */
  readonly classNames?: EventCalendarClassNames;
}
declare function EventCalendarPreset({ toolbarExtra, hideToolbar, classNames, ...root }: EventCalendarProps): import("react/jsx-runtime").JSX.Element;
/** The preset calendar, carrying its parts: `EventCalendar.Root`, `.Toolbar`, `.Today`, `.Step`, `.Prev`, `.Next`, `.Title`, `.ViewSwitcher`, `.View`. */
export declare const EventCalendar: typeof EventCalendarPreset & {
  readonly Root: typeof EventCalendarRoot;
  readonly Toolbar: typeof EventCalendarToolbarPart;
  readonly Today: typeof EventCalendarToday;
  readonly Step: typeof EventCalendarStep;
  readonly Prev: typeof EventCalendarPrev;
  readonly Next: typeof EventCalendarNext;
  readonly Title: typeof EventCalendarTitle;
  readonly ViewSwitcher: typeof EventCalendarViewSwitcher;
  readonly View: typeof EventCalendarViewPart;
};
//#endregion
export {};
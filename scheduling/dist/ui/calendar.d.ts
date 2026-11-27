import { CalendarEvent, CalendarView, Resource } from "../core/model.js";
import { EditScope, SlotSelection } from "../core/edit.js";
import { EventSource } from "../core/source.js";
import "../core/index.js";
import { CalendarState, UseCalendarOptions } from "../react/use-calendar.js";
import { SourceStatus } from "../react/use-event-source.js";
import { EventStore } from "../react/use-event-store.js";
import "../react/index.js";
import { CalendarViewProps } from "./shared.js";
import { ViewSwitcherProps } from "./toolbar.js";
import { ReactNode } from "react";
//#region src/ui/calendar.d.ts
/** The view settings `EventCalendar.View` passes to the view it draws. */
export interface EventCalendarLayoutOptions {
  /** The rows of the resource timeline; setting it also offers the timeline view. */
  readonly resources?: readonly Resource[];
  /** Week view columns: 7, or 5 for a work week. */
  readonly weekDays?: number;
  /** Minutes per grid line in the week and day views; the view uses 30 when unset. */
  readonly slotMinutes?: number;
  /** Minutes a drag, resize or key nudge snaps to; the views use 15 when unset. */
  readonly snapMinutes?: number;
  /** Pixels per hour in the week and day views; the view uses 48 when unset. */
  readonly hourHeight?: number;
  readonly agendaDays?: number;
  readonly timelineDays?: number;
}
export interface EventCalendarRootProps extends Omit<CalendarViewProps, "date" | "events" | "selectedKey">, Omit<UseCalendarOptions, "timeZone" | "locale" | "formatter">, EventCalendarLayoutOptions {
  /** Controlled events (instants). Edits arrive as `onEventChange`, or folded into `onEventsChange`. */
  readonly events?: readonly CalendarEvent[];
  /** Uncontrolled events: the Root folds every drag, resize, keyboard edit and delete into its own list. */
  readonly defaultEvents?: readonly CalendarEvent[];
  /** Called after every edit with the whole new event list. */
  readonly onEventsChange?: (events: readonly CalendarEvent[]) => void;
  /** Load events per visible range instead (an API, a feed). Edits then go to `onEventChange` only. */
  readonly source?: EventSource;
  /** How an edit to one occurrence of a repeating event lands when the Root folds it in. */
  readonly editScope?: EditScope;
  /** The selected occurrence's key (controlled, with `onSelectedKeyChange`); uncontrolled from `defaultSelectedKey` when omitted. */
  readonly selectedKey?: string;
  /** The occurrence key selected first when uncontrolled. */
  readonly defaultSelectedKey?: string;
  /** Called when the selection changes, with the occurrence key or `undefined`. */
  readonly onSelectedKeyChange?: (key: string | undefined) => void;
  /** Turn a drawn range into a new event (title, colour…); the Root adds it with the range's times. */
  readonly createEvent?: (selection: SlotSelection) => Omit<CalendarEvent, "start" | "end" | "allDay"> | undefined;
  /** Views offered, in order. Defaults to month, week, day, agenda (+ timeline when `resources` is set). */
  readonly views?: readonly CalendarView[];
  /** Whether T, ←/→ and M/W/D/A/R work while focus is inside (not in a text field), on `@kitora/keyboard`. @default true */
  readonly keyboardShortcuts?: boolean;
  /** Classes for the calendar's root element. */
  readonly className?: string;
  /** The calendar's parts (`EventCalendar.Toolbar`, `EventCalendar.View`) or your own; the parts read the Root through context. */
  readonly children?: ReactNode;
}
/** What `EventCalendar.Root` shares with its parts: navigation, views, the wired view props, layout, the event store and the load status. */
export interface EventCalendarContextValue {
  readonly calendar: CalendarState;
  readonly views: readonly CalendarView[];
  /** What every view gets: the events, the zone, the wired handlers. */
  readonly viewProps: CalendarViewProps;
  readonly layout: EventCalendarLayoutOptions;
  readonly store: EventStore;
  readonly status: SourceStatus;
}
/** The nearest `EventCalendar.Root`'s state, for a custom part. Throws outside a Root. */
export declare function useEventCalendarContext(): EventCalendarContextValue;
/** The root of the composable calendar: holds navigation, events, selection and loading, and shares them with `EventCalendar` parts. */
export declare function EventCalendarRoot(props: EventCalendarRootProps): import("react/jsx-runtime").JSX.Element;
export interface EventCalendarToolbarPartProps {
  /** Controls placed before the view switcher in the default layout. */
  readonly extra?: ReactNode;
  /** Replace the default layout entirely with your own arrangement of parts. */
  readonly children?: ReactNode;
  /** Classes for the toolbar row. */
  readonly className?: string;
}
/** The toolbar row. Without children: Today, Previous / Next, Title, `extra`, the view switcher. */
export declare function EventCalendarToolbarPart({ extra, children, className }: EventCalendarToolbarPartProps): import("react/jsx-runtime").JSX.Element;
/** The Today button of `EventCalendar`: moves the anchor to today. */
export declare function EventCalendarToday({ className, children }: {
  /** Classes for the button. */
  readonly className?: string;
  /** The button's label; defaults to "Today". */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Previous and Next as one joined pair; use `EventCalendar.Prev` / `EventCalendar.Next` to place them apart. */
export declare function EventCalendarStep({ className, classNames }: {
  /** Classes for the joined pair. */
  readonly className?: string;
  /** Classes for each button. */
  readonly classNames?: {
    readonly prev?: string;
    readonly next?: string;
  };
}): import("react/jsx-runtime").JSX.Element;
/** The Previous button of `EventCalendar`, on its own; steps back one view length. */
export declare function EventCalendarPrev({ className, children }: {
  /** Classes for the button. */
  readonly className?: string;
  /** The button's content; defaults to "‹". */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The Next button of `EventCalendar`, on its own; steps forward one view length. */
export declare function EventCalendarNext({ className, children }: {
  /** Classes for the button. */
  readonly className?: string;
  /** The button's content; defaults to "›". */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The `EventCalendar` toolbar title for the shown range ("October 2026"). */
export declare function EventCalendarTitle({ className }: {
  /** Classes for the title element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `EventCalendar` view switcher: one segment per offered view. */
export declare function EventCalendarViewSwitcher(props: Pick<ViewSwitcherProps, "labels" | "className" | "classNames">): import("react/jsx-runtime").JSX.Element;
/** A renderer for one view: the wired view props plus the Root's layout options. */
export type EventCalendarViewRenderer = (props: CalendarViewProps, layout: EventCalendarLayoutOptions) => ReactNode;
/** The kit's renderer per view; `EventCalendar.View`'s `render` overrides any of them. */
export declare const DEFAULT_VIEW_RENDERERS: Record<CalendarView, EventCalendarViewRenderer>;
export interface EventCalendarViewPartProps {
  /** Swap the renderer of any view (a custom agenda, a third-party grid). */
  readonly render?: Partial<Record<CalendarView, EventCalendarViewRenderer>>;
  /** Classes for the view's wrapper element. */
  readonly className?: string;
}
/** The active view, filling the space left by the toolbar. */
export declare function EventCalendarViewPart({ render, className }: EventCalendarViewPartProps): import("react/jsx-runtime").JSX.Element;
//#endregion
import { CalendarView } from "../core/model.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/toolbar.d.ts
/** The text of each view's segment in the view switcher. */
export declare const VIEW_LABELS: Record<CalendarView, string>;
/** The shortcut for a view, for a tooltip ("W"); the bindings themselves live in `useCalendarShortcuts`. */
export declare function viewKey(view: CalendarView): string;
/** Previous / Next as one joined pair. */
export declare function StepButtons({ onPrev, onNext, className, classNames }: {
  /** Called when Previous is pressed. */
  readonly onPrev: () => void;
  /** Called when Next is pressed. */
  readonly onNext: () => void;
  /** Classes for the joined pair. */
  readonly className?: string;
  /** Classes for each button. */
  readonly classNames?: {
    readonly prev?: string;
    readonly next?: string;
  };
}): import("react/jsx-runtime").JSX.Element;
/** The range title, announced politely when it changes. */
export declare function ToolbarTitle({ children, className }: {
  /** The title text. */
  readonly children: ReactNode;
  /** Classes for the heading. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ViewSwitcherProps {
  /** The pressed view. */
  readonly view: CalendarView;
  /** The views offered, in order; nothing renders for fewer than two. */
  readonly views: readonly CalendarView[];
  /** Called when another view is pressed, with it. */
  readonly onViewChange: (view: CalendarView) => void;
  /** Override any label ("Wk" for week). */
  readonly labels?: Partial<Record<CalendarView, string>>;
  /** Classes for the group's root element. */
  readonly className?: string;
  /** Classes for every segment, and added classes for the pressed one. */
  readonly classNames?: {
    readonly item?: string;
    readonly active?: string;
  };
}
/** The views as a segmented toggle group (`aria-pressed` items). Renders nothing for a single view. */
export declare function ViewSwitcher({ view, views, onViewChange, labels, className, classNames }: ViewSwitcherProps): import("react/jsx-runtime").JSX.Element | null;
export interface CalendarToolbarProps {
  /** The range title, from `useCalendar`. */
  readonly title: string;
  /** The pressed view. */
  readonly view: CalendarView;
  /** The views offered in the switcher, in order. */
  readonly views: readonly CalendarView[];
  /** Called when another view is picked, with it. */
  readonly onViewChange: (view: CalendarView) => void;
  /** Called when Previous is pressed. */
  readonly onPrev: () => void;
  /** Called when Next is pressed. */
  readonly onNext: () => void;
  /** Called when Today is pressed. */
  readonly onToday: () => void;
  /** Extra controls between the title and the view switcher (a zone select, a filter). */
  readonly children?: ReactNode;
  /** Classes for the toolbar row. */
  readonly className?: string;
}
/** The standard one-row layout: Today, Previous / Next, the title, extras, the view switcher. */
export declare function CalendarToolbar({ title, view, views, onViewChange, onPrev, onNext, onToday, children, className }: CalendarToolbarProps): import("react/jsx-runtime").JSX.Element;
/** The toolbar's row: a labelled `role="toolbar"` strip. */
export declare function ToolbarFrame({ children, className }: {
  /** The toolbar's controls. */
  readonly children: ReactNode;
  /** Classes for the row. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
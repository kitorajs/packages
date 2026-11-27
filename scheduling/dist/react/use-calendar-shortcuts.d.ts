import { CalendarView } from "../core/model.js";
import "../core/index.js";
import { RefObject } from "react";
//#region src/react/use-calendar-shortcuts.d.ts
/** The default key per view; a host passes its own map to rebind or drop one. */
export declare const VIEW_SHORTCUTS: Readonly<Record<CalendarView, string>>;
/** Command ids, stable so a host can rebind them through its keymap. */
export declare const CALENDAR_COMMANDS: {
  readonly today: "calendar.today";
  readonly prev: "calendar.prev";
  readonly next: "calendar.next";
  readonly view: (v: CalendarView) => string;
};
/** The calendar steps the shortcuts call: the views offered, Today, Previous, Next and view switching. */
export interface CalendarShortcutActions {
  readonly views: readonly CalendarView[];
  readonly today: () => void;
  readonly prev: () => void;
  readonly next: () => void;
  readonly setView: (view: CalendarView) => void;
}
/** Whether the calendar shortcuts are on and which key opens each view. */
export interface UseCalendarShortcutsOptions {
  readonly enabled?: boolean;
  /** Keys per view; defaults to {@link VIEW_SHORTCUTS}. */
  readonly viewKeys?: Readonly<Partial<Record<CalendarView, string>>>;
}
/** Binds the calendar's shortcuts while `host` holds focus. */
export declare function useCalendarShortcuts(host: RefObject<HTMLElement | null>, actions: CalendarShortcutActions, options?: UseCalendarShortcutsOptions): void;
//#endregion
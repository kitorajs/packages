import { CalendarViewProps } from "./shared.js";
//#region src/ui/time-grid.d.ts
export interface TimeGridViewProps extends CalendarViewProps {
  /** Day columns: 1 for a day view, 7 for a week, 5 for a work week. A count above 1 starts on `weekStartsOn`. */
  readonly days?: number;
  /** Grid lines and drag-to-create granularity. */
  readonly slotMinutes?: number;
  /** Move and resize granularity. */
  readonly snapMinutes?: number;
  /** Pixel height of one hour. */
  readonly hourHeight?: number;
  /** First and last hour drawn (0–24). */
  readonly dayStartHour?: number;
  /** The hour the grid ends at (exclusive, 0–24). @default 24 */
  readonly dayEndHour?: number;
  /** Hour scrolled into view on mount. */
  readonly scrollToHour?: number;
  /** Whether to show the all-day lane above the hours. @default true */
  readonly showAllDay?: boolean;
  /** Classes for the view's root element; the same as `classNames.root`. */
  readonly className?: string;
}
/** The week and day views: day columns over an hour grid, with overlapping events side by side, an all-day lane, a now line, and drag to move, resize or create. */
export declare function TimeGridView(props: TimeGridViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion
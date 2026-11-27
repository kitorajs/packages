import { Resource } from "../core/model.js";
import "../core/index.js";
import { CalendarViewProps } from "./shared.js";
//#region src/ui/timeline.d.ts
export interface ResourceTimelineProps extends CalendarViewProps {
  /** The rows, one per person, room or other resource; events land on the row of their `resourceId`. */
  readonly resources: readonly Resource[];
  /** Days across the axis, from `date`. */
  readonly days?: number;
  /** Hours drawn each day; hours outside are skipped (a work day of 8–18). */
  readonly dayStartHour?: number;
  /** The last hour drawn each day (exclusive, 0–24); 21 for a single day and 24 for several when unset. */
  readonly dayEndHour?: number;
  /** Pixel width of one hour. */
  readonly hourWidth?: number;
  /** Minutes a drag or key nudge snaps to. @default 15 */
  readonly snapMinutes?: number;
  /** Width of the resource column. */
  readonly resourceWidth?: number;
  /** Classes for the view's root element; the same as `classNames.root`. */
  readonly className?: string;
}
/** The resource timeline: one row per resource along a horizontal time axis, with events as bars you can drag along time and between rows. */
export declare function ResourceTimeline(props: ResourceTimelineProps): import("react/jsx-runtime").JSX.Element;
//#endregion
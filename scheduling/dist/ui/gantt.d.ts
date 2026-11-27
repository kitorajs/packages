import { Weekday } from "../core/time.js";
import { GanttTask, GanttZoom } from "../core/gantt.js";
import { CalendarFormatter } from "../core/format.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/gantt.d.ts
/** The kinds of edit a Gantt chart reports. */
export declare const GANTT_CHANGE_KINDS: readonly ["move", "resize-start", "resize-end", "progress", "keyboard"];
/** What the user did to a task bar: `move`, `resize-start`, `resize-end`, `progress` or `keyboard`. */
export type GanttChangeKind = (typeof GANTT_CHANGE_KINDS)[number];
/** One edit to a task from the chart: the task, what was done and its new dates and progress. */
export interface GanttChange {
  readonly task: GanttTask;
  readonly kind: GanttChangeKind;
  readonly start: Date;
  readonly end: Date;
  readonly progress: number;
}
export interface GanttProps {
  /** The tasks to chart, in list order; `parentId` nests them. */
  readonly tasks: readonly GanttTask[];
  /** The zoom level (controlled, with `onZoomChange`); uncontrolled from `defaultZoom` when omitted. */
  readonly zoom?: GanttZoom;
  /** The zoom level first shown when uncontrolled. @default "day" */
  readonly defaultZoom?: GanttZoom;
  /** Called when the toolbar's zoom switcher changes the zoom, with the new level. */
  readonly onZoomChange?: (zoom: GanttZoom) => void;
  /** Floating date of "today" (the line and the scroll target); defaults to now. */
  readonly today?: Date;
  /** Called when a bar is moved, resized, has its progress dragged or is nudged by key, with the change; bars are read-only when omitted. */
  readonly onTaskChange?: (change: GanttChange) => void;
  /** Called when a bar or row is clicked, with its task (after selecting it). */
  readonly onTaskClick?: (task: GanttTask) => void;
  /** The selected task (controlled); `defaultSelectedId` leaves it to the chart. A click selects. */
  readonly selectedId?: string;
  /** The task selected first when uncontrolled. */
  readonly defaultSelectedId?: string;
  /** Called when the selection changes, with the task id or `undefined`. */
  readonly onSelectedIdChange?: (id: string | undefined) => void;
  /** Drag from a bar's end dot onto another bar. Absent = no link handles. */
  readonly onLinkCreate?: (fromId: string, toId: string) => void;
  /** Drag a row's grip to reorder it among its siblings. Absent = no grips. */
  readonly onTasksReorder?: (tasks: GanttTask[]) => void;
  /** Ids of the collapsed parent tasks (controlled, with `onCollapsedChange`); uncontrolled from `defaultCollapsed` when omitted. */
  readonly collapsed?: ReadonlySet<string>;
  /** Ids of the parent tasks collapsed first when uncontrolled; none when unset. */
  readonly defaultCollapsed?: ReadonlySet<string>;
  /** Called when a parent task is collapsed or expanded, with the new set of collapsed ids. */
  readonly onCollapsedChange?: (collapsed: ReadonlySet<string>) => void;
  /** Height of each row in pixels. @default 32 */
  readonly rowHeight?: number;
  /** Width of the task list; 0 hides it. */
  readonly listWidth?: number;
  /** BCP 47 locale for the header and date labels; the runtime's when unset. */
  readonly locale?: string;
  /** Formats the Start column and bar labels (`shortDate`); defaults to `intlFormatter({ locale })`. */
  readonly formatter?: CalendarFormatter;
  /** The first day of the week for week headers (0 = Sunday); Monday when unset. */
  readonly weekStartsOn?: Weekday;
  /** Whether to hide the toolbar row (Today, task and conflict counts, zoom switcher). */
  readonly hideToolbar?: boolean;
  /** Extra controls in the toolbar row, before the zoom switcher. */
  readonly toolbarExtra?: ReactNode;
  /** Classes for the chart's root element. */
  readonly className?: string;
  /** Class names per part, merged after the kit's own. */
  readonly classNames?: {
    readonly root?: string;
    readonly row?: string;
    readonly bar?: string;
    readonly selected?: string;
  };
}
/** A Gantt chart: a collapsible task list beside dated bars with progress, dependency arrows, today line and zoom, editable by drag and keyboard. */
export declare function Gantt(props: GanttProps): import("react/jsx-runtime").JSX.Element;
//#endregion
import { Weekday } from "./time.js";
import { EventColor } from "./model.js";
//#region src/core/gantt.d.ts
/** One task row of a Gantt chart: a dated bar or milestone, with progress, parent and dependencies. */
export interface GanttTask {
  readonly id: string;
  readonly name: string;
  /** Floating dates: the bar runs from `start` to the exclusive `end` (a 1-day task ends the next day). */
  readonly start: Date;
  readonly end: Date;
  /** 0–1. */
  readonly progress?: number;
  /** Ids of tasks that must finish before this one starts (finish-to-start). */
  readonly dependencies?: readonly string[];
  readonly parentId?: string;
  /** A zero-length marker drawn as a diamond. */
  readonly milestone?: boolean;
  readonly color?: EventColor;
  readonly assignee?: string;
}
/** The zoom levels a Gantt chart offers, from widest days to narrowest. */
export declare const GANTT_ZOOMS: readonly ["day", "week", "month"];
/** A Gantt zoom level: `day`, `week` or `month`. */
export type GanttZoom = (typeof GANTT_ZOOMS)[number];
/** Pixel width of one day at each zoom: wide enough to read a day label, narrow enough for a quarter on screen. */
export declare const GANTT_DAY_WIDTH: Record<GanttZoom, number>;
/** One cell of a Gantt header tier, with its label and horizontal position. */
export interface HeaderCell {
  readonly key: string;
  readonly label: string;
  readonly x: number;
  readonly width: number;
  /** Saturday / Sunday at day zoom, for shading. */
  readonly weekend?: boolean;
  readonly today?: boolean;
}
/** A Gantt chart's horizontal scale: its date span, date ↔ x mapping and two header tiers. */
export interface GanttScale {
  readonly zoom: GanttZoom;
  readonly start: Date;
  readonly end: Date;
  readonly dayWidth: number;
  readonly width: number;
  readonly x: (date: Date) => number;
  /** x → date, snapped to whole days. */
  readonly dateAt: (x: number) => Date;
  readonly top: readonly HeaderCell[];
  readonly bottom: readonly HeaderCell[];
}
/** The zoom, padding and locale a Gantt scale is built with. */
export interface ScaleOptions {
  readonly zoom: GanttZoom;
  readonly today?: Date;
  /** Days of air on each side of the tasks. */
  readonly padDays?: number;
  readonly weekStartsOn?: Weekday;
  readonly locale?: string;
}
/** The axis over all tasks (and today), aligned to whole units of the zoom. */
export declare function ganttScale(tasks: readonly GanttTask[], options: ScaleOptions): GanttScale;
/** A row of the visible task tree. */
export interface GanttRow {
  readonly task: GanttTask;
  readonly depth: number;
  readonly hasChildren: boolean;
  readonly index: number;
}
/** Parents span their children: start = earliest child start, end = latest child end, progress = duration-weighted. */
export declare function rollupTasks(tasks: readonly GanttTask[]): GanttTask[];
/** Depth-first rows in input order, skipping children of collapsed parents. */
export declare function visibleRows(tasks: readonly GanttTask[], collapsed: ReadonlySet<string>): GanttRow[];
/** A finish-to-start arrow between two tasks, flagged when the successor starts too early. */
export interface DependencyLink {
  readonly from: string;
  readonly to: string;
  /** The successor starts before the predecessor finishes. */
  readonly violated: boolean;
}
/** Every finish-to-start link whose both ends exist. */
export declare function dependencyLinks(tasks: readonly GanttTask[]): DependencyLink[];
/**
 * The SVG path of an arrow from the end of one bar to the start of another (row centres y1, y2).
 * When the successor starts right of the predecessor's end it is a single elbow; otherwise the line
 * steps out, drops to the gap between the rows, runs back and steps in.
 */
export declare function dependencyPath(x1: number, y1: number, x2: number, y2: number, rowHeight: number, stub?: number): string;
/**
 * Moves successors later so every finish-to-start link holds, cascading down the chain; tasks that
 * already satisfy their links never move, and nothing is ever pulled earlier. Cycles are ignored.
 */
export declare function autoSchedule(tasks: readonly GanttTask[]): GanttTask[];
/** Ids of every task downstream of `id` through dependencies, for highlighting a chain. */
export declare function successorsOf(tasks: readonly GanttTask[], id: string): Set<string>;
/** The sibling group key of a task: its parent id, or ROOT_GROUP for top-level tasks. */
export declare const ROOT_GROUP = "__root";
/** The sibling group a task reorders within: its parent id, or {@link ROOT_GROUP} for top-level tasks. */
export declare function siblingGroup(task: GanttTask): string;
/**
 * Rewrites the order of one sibling group (the tasks sharing `group`) to `orderedIds`, leaving every
 * other task where it is: the group's slots in the array are refilled in the new order.
 */
export declare function reorderSiblings(tasks: readonly GanttTask[], group: string, orderedIds: readonly string[]): GanttTask[];
//#endregion
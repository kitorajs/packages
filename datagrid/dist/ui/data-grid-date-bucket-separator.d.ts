import { DataGridColumn } from "../types.js";
import * as React from "react";
//#region src/ui/data-grid-date-bucket-separator.d.ts
/** Options of `defineDateBucketColumn`: how rows fall into date buckets, how a bucket is labelled, and the column id. */
export interface DateBucketOptions<TRow> {
  /**
   * Stable key the row falls into. Two rows are in the same bucket iff
   * `bucketKey(a) === bucketKey(b)`. Most callers want a normalized
   * `startOfDay(date).toISOString()` so timezone / time-of-day doesn't
   * split a logical "day" across buckets.
   */
  bucketKey: (row: TRow) => string;
  /**
   * Render the section header label for a bucket key. Receives the key
   * exactly as `bucketKey` produced it. Typical: `formatRelativeDay`,
   * `formatMonth`, etc.
   */
  format: (key: string, rows: TRow[]) => React.ReactNode;
  /**
   * Stable column id used by the UI provider's `groupByColumnId`. Must
   * be unique across `columns`.
   * @default "date-bucket"
   */
  id?: string;
  /**
   * Optional placement — `'above'` (default, Discord / GitHub commit log
   * convention) renders the header before the first row of the bucket.
   * `'below'` (Slack convention) is a possible later variant, not decided
   * yet. v1 always renders above.
   */
  placement?: 'above';
}
/**
 * Builds a virtual `DataGridColumn` that, when set as the active group-
 * by column, drives Slack-style date-bucket section headers.
 *
 * The returned column has no body cell — it exists only to carry the
 * `meta.groupValue` + `meta.groupLabel` extractors that the existing
 * group-header renderer in `<DataGrid>` consumes. It's marked
 * `hideable: false` and gets no header text, so adding it to your
 * `columns` array is invisible until the grouping is active.
 */
export declare function defineDateBucketColumn<TRow>(opts: DateBucketOptions<TRow>): DataGridColumn<TRow>;
export interface DataGridDateBucketActivatorProps {
  /**
   * Column id passed to `defineDateBucketColumn({ id })`.
   * @default "date-bucket"
   */
  columnId?: string;
  /**
   * If `true`, restore the previous `groupByColumnId` on unmount.
   * Keeps mount/unmount semantics symmetric so this
   * primitive composes inside conditional render paths (e.g. mode
   * toggles in a playground).
   * @default true
   */
  restoreOnUnmount?: boolean;
}
/**
 * Imperatively activates date-bucket grouping. Mount it anywhere inside
 * `<DataGridUIProvider>` to set `groupByColumnId` to the bucket column;
 * unmount restores whatever was previously active. Lets you toggle
 * date buckets on / off without touching the user's other groupBy state.
 */
export declare function DataGridDateBucketActivator({ columnId, restoreOnUnmount }: DataGridDateBucketActivatorProps): null;
/**
 * Truncate a date to the start of its UTC day. Pass through `bucketKey`
 * to get a stable, sortable bucket id ("2026-05-14T00:00:00.000Z").
 *
 *   bucketKey: (r) => startOfDayKey(new Date(r.createdAt))
 */
export declare function startOfDayKey(date: Date): string;
/**
 * Slack-style relative day label. Used in `format`:
 *
 *   format: (key) => formatRelativeDay(new Date(key))
 *
 * Yields: "Today", "Yesterday", "Wednesday" (within last 7 days),
 * "Mar 14, 2026" (older).
 */
export declare function formatRelativeDay(date: Date, now?: Date): string;
//#endregion
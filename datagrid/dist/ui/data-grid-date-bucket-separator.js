"use client";
import { useDataGridUI } from "../ui-provider.js";
import * as React from "react";
//#region src/ui/data-grid-date-bucket-separator.tsx
/**
* Date-bucket section separators — Slack / Discord / activity-feed shape.
*
*   ── Today ──────────────────────────────────────────
*   row · row · row
*   ── Yesterday ──────────────────────────────────────
*   row · row · row
*   ── Mar 14 ─────────────────────────────────────────
*   row · row · row
*
* Piggy-backs on the existing group-by infrastructure (`meta.groupValue`
* + `meta.groupLabel` + `meta.groupable: true` on a virtual column).
* No new render path; the existing `<DataGrid>` group-header rows do the
* heavy lifting, and the kanban / media-grid layouts can pick the same
* grouping signal up automatically.
*
* Works on top of any pagination mode — buckets are derived per-row, so
* cursor / offset / infinite-appended rows all bucket naturally.
*
* Usage:
*
*   const bucket = defineDateBucketColumn<Activity>({
*     bucketKey: (r) => startOfDay(new Date(r.createdAt)).toISOString(),
*     format: (key) => formatRelativeDay(new Date(key)),
*   })
*
*   const columns = defineColumns<Activity>()([bucket, ...regularColumns])
*
*   <DataGridUIProvider defaultGroupByColumnId="date-bucket">
*     <DataGridProvider adapter={...}>
*       <DataGrid columns={columns} />
*     </DataGridProvider>
*   </DataGridUIProvider>
*
* Or activate dynamically by mounting <DataGridDateBucketActivator
* columnId="date-bucket" /> inside the provider tree.
*/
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
function defineDateBucketColumn(opts) {
	const { bucketKey, format, id = "date-bucket" } = opts;
	return {
		id,
		header: "",
		cell: () => null,
		meta: {
			groupable: true,
			groupValue: bucketKey,
			groupLabel: format,
			hideable: false,
			className: "hidden"
		}
	};
}
/**
* Imperatively activates date-bucket grouping. Mount it anywhere inside
* `<DataGridUIProvider>` to set `groupByColumnId` to the bucket column;
* unmount restores whatever was previously active. Lets you toggle
* date buckets on / off without touching the user's other groupBy state.
*/
function DataGridDateBucketActivator({ columnId = "date-bucket", restoreOnUnmount = true }) {
	const { groupByColumnId, setGroupByColumnId } = useDataGridUI();
	const groupByRef = React.useRef(groupByColumnId);
	groupByRef.current = groupByColumnId;
	const restoreRef = React.useRef(restoreOnUnmount);
	restoreRef.current = restoreOnUnmount;
	React.useEffect(() => {
		const prev = groupByRef.current;
		if (prev !== columnId) setGroupByColumnId(columnId);
		return () => {
			if (restoreRef.current && groupByRef.current === columnId) setGroupByColumnId(prev);
		};
	}, [columnId, setGroupByColumnId]);
	return null;
}
/**
* Truncate a date to the start of its UTC day. Pass through `bucketKey`
* to get a stable, sortable bucket id ("2026-05-14T00:00:00.000Z").
*
*   bucketKey: (r) => startOfDayKey(new Date(r.createdAt))
*/
function startOfDayKey(date) {
	const d = new Date(date);
	d.setUTCHours(0, 0, 0, 0);
	return d.toISOString();
}
/**
* Slack-style relative day label. Used in `format`:
*
*   format: (key) => formatRelativeDay(new Date(key))
*
* Yields: "Today", "Yesterday", "Wednesday" (within last 7 days),
* "Mar 14, 2026" (older).
*/
function formatRelativeDay(date, now = /* @__PURE__ */ new Date()) {
	const sameDay = (a, b) => a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() === b.getUTCDate();
	const yesterday = new Date(now);
	yesterday.setUTCDate(now.getUTCDate() - 1);
	if (sameDay(date, now)) return "Today";
	if (sameDay(date, yesterday)) return "Yesterday";
	if (now.getTime() - date.getTime() < 6048e5) return date.toLocaleDateString(void 0, { weekday: "long" });
	if (date.getUTCFullYear() === now.getUTCFullYear()) return date.toLocaleDateString(void 0, {
		month: "short",
		day: "numeric"
	});
	return date.toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		year: "numeric"
	});
}
//#endregion
export { DataGridDateBucketActivator, defineDateBucketColumn, formatRelativeDay, startOfDayKey };

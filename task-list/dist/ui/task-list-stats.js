"use client";
import { useTaskList } from "../provider.js";
import { useOptionalTaskListUI } from "../ui-provider.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { StatCard } from "@kitora/display";
//#region src/ui/task-list-stats.tsx
/**
* Compact KPI strip — Total, Open, Done, Blocked. Plug-in feature; reads
* from the providers, no data wiring needed.
*/
function TaskListStats({ tasks, className }) {
	const { groups } = useTaskList();
	const ui = useOptionalTaskListUI();
	const source = tasks ?? ui?.allFilteredTasks ?? groups.flatMap((g) => g.tasks);
	const stats = React.useMemo(() => {
		const flat = flattenAll(source);
		return {
			total: flat.length,
			open: flat.filter((t) => t.status !== "done" && t.status !== "cancelled").length,
			done: flat.filter((t) => t.status === "done").length,
			blocked: flat.filter((t) => t.status === "blocked").length
		};
	}, [source]);
	return /* @__PURE__ */ jsxs("div", {
		className: className ?? "grid grid-cols-2 gap-3 sm:grid-cols-4",
		children: [
			/* @__PURE__ */ jsx(StatCard, {
				label: "Total",
				value: stats.total
			}),
			/* @__PURE__ */ jsx(StatCard, {
				label: "Open",
				value: stats.open,
				footnote: "not done"
			}),
			/* @__PURE__ */ jsx(StatCard, {
				label: "Done",
				value: stats.done,
				footnote: "completed"
			}),
			/* @__PURE__ */ jsx(StatCard, {
				label: "Blocked",
				value: stats.blocked,
				footnote: "needs unblock",
				classNames: stats.blocked > 0 ? { value: BLOCKED_TONE } : void 0
			})
		]
	});
}
/** Tints the Blocked count only when something is blocked, so a zero stays neutral. */
const BLOCKED_TONE = "text-rose-700 dark:text-rose-400";
function flattenAll(tasks) {
	const out = [];
	for (const t of tasks) {
		out.push(t);
		if (t.subtasks?.length) out.push(...flattenAll(t.subtasks));
	}
	return out;
}
//#endregion
export { TaskListStats };

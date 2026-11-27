"use client";
import { useTaskList } from "../provider.js";
import { TaskList } from "./task-list.js";
import { useTaskListUI } from "../ui-provider.js";
import { ConnectedTaskListBoard } from "../connected.js";
import { KanbanBoard } from "./kanban-board.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/task-list-view.tsx
/**
* Switches between board / flat / kanban based on `useTaskListUI().view`.
* Reads `filteredGroups` from the UI provider — drop in once and the
* surrounding filter components update it for free.
*/
function TaskListView() {
	const { mutators } = useTaskList();
	const { view, filteredGroups } = useTaskListUI();
	if (view === "flat") return /* @__PURE__ */ jsx(FlatGroups, { groups: filteredGroups });
	if (view === "kanban") return /* @__PURE__ */ jsx(KanbanBoard, {
		tasks: filteredGroups.flatMap((g) => g.tasks),
		groupBy: "status",
		onTaskOpen: mutators.updateTask ? void 0 : void 0,
		onTaskMove: mutators.updateTask ? (t, newStatus) => mutators.updateTask(t.id, {
			status: newStatus,
			done: newStatus === "done"
		}) : void 0
	});
	return /* @__PURE__ */ jsx(ConnectedTaskListBoard, { groups: filteredGroups });
}
/**
* Flat-list view — renders each group's filtered tasks as a section.
* No drag, no kanban — used as a denser alternative to the board.
*/
function FlatGroups({ groups }) {
	const { mutators } = useTaskList();
	const { setPreviewId } = useTaskListUI();
	return /* @__PURE__ */ jsx("div", {
		className: "space-y-3",
		children: groups.map((g) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsxs("header", {
			className: "mb-1.5 flex items-baseline gap-2",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "text-sm font-semibold tracking-tight",
				children: g.title
			}), /* @__PURE__ */ jsx("span", {
				className: "font-mono text-[10px] text-muted-foreground",
				children: g.tasks.length
			})]
		}), /* @__PURE__ */ jsx(TaskList, {
			tasks: g.tasks,
			onToggle: mutators.updateTask ? (t, next) => mutators.updateTask(t.id, {
				done: next,
				status: next ? "done" : "todo"
			}) : void 0,
			onOpen: (t) => setPreviewId(t.id)
		})] }, g.id))
	});
}
//#endregion
export { FlatGroups, TaskListView };

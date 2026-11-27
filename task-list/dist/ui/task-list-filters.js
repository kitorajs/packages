"use client";
import { useTaskListUI } from "../ui-provider.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
import { Combobox } from "@kitora/collections/ui";
import { FilterBar } from "@kitora/ui/filter-bar";
//#region src/ui/task-list-filters.tsx
/** Maps filter options onto the collections combobox's item shape (`id` is the value). */
function toEntries(options) {
	return options.map((o) => ({
		id: o.value,
		label: o.label,
		hint: o.hint,
		keywords: [o.value]
	}));
}
/**
* The filter combobox both filters share. The collections `Combobox` with
* `clearable` off: "Any …" is the reset option, so the field never sits empty,
* and a cleared value (never sent with clearable off, kept for safety) falls
* back to `'all'`.
*/
function FilterCombobox({ options, triggerWidth, ariaLabel, value, onChange }) {
	const items = React.useMemo(() => toEntries(options), [options]);
	return /* @__PURE__ */ jsx(Combobox, {
		"aria-label": ariaLabel,
		className: triggerWidth,
		items,
		value,
		clearable: false,
		onChange: (id) => onChange(id ?? "all")
	});
}
const DEFAULT_STATUS_OPTIONS = [
	{
		value: "all",
		label: "Any status"
	},
	{
		value: "todo",
		label: "Todo"
	},
	{
		value: "doing",
		label: "In progress"
	},
	{
		value: "review",
		label: "In review"
	},
	{
		value: "blocked",
		label: "Blocked"
	},
	{
		value: "done",
		label: "Done"
	}
];
const DEFAULT_PRIORITY_OPTIONS = [
	{
		value: "all",
		label: "Any priority"
	},
	{
		value: "p0",
		label: "P0",
		hint: "urgent"
	},
	{
		value: "p1",
		label: "P1",
		hint: "high"
	},
	{
		value: "p2",
		label: "P2",
		hint: "medium"
	},
	{
		value: "p3",
		label: "P3",
		hint: "low"
	}
];
/** A combobox that sets the task list's status filter; place it inside a `TaskListUIProvider`. */
function TaskListStatusFilter({ options = DEFAULT_STATUS_OPTIONS, triggerWidth = "w-36", "aria-label": ariaLabel = "Status" }) {
	const { statusFilter, setStatusFilter } = useTaskListUI();
	return /* @__PURE__ */ jsx(FilterCombobox, {
		ariaLabel,
		triggerWidth,
		options,
		value: statusFilter,
		onChange: (v) => setStatusFilter(v)
	});
}
/** A combobox that sets the task list's priority filter; place it inside a `TaskListUIProvider`. */
function TaskListPriorityFilter({ options = DEFAULT_PRIORITY_OPTIONS, triggerWidth = "w-36", "aria-label": ariaLabel = "Priority" }) {
	const { priorityFilter, setPriorityFilter } = useTaskListUI();
	return /* @__PURE__ */ jsx(FilterCombobox, {
		ariaLabel,
		triggerWidth,
		options,
		value: priorityFilter,
		onChange: setPriorityFilter
	});
}
/**
* Owner / project chips. Only renders facets present in the data, derived
* from the provider so it auto-prunes when no tasks match.
*/
function TaskListFilterChips() {
	const { filters, setFilters, owners, projects } = useTaskListUI();
	const available = [...owners.length ? [{
		id: "owner",
		label: "Owner"
	}] : [], ...projects.length ? [{
		id: "project",
		label: "Project"
	}] : []];
	return /* @__PURE__ */ jsx(FilterBar, {
		filters,
		onRemove: (id) => setFilters((p) => p.filter((f) => f.id !== id)),
		available,
		onAdd: (id) => {
			if (id === "owner" && owners[0]) setFilters((p) => [...p, {
				id: "owner",
				label: "Owner",
				value: owners[0]
			}]);
			else if (id === "project" && projects[0]) setFilters((p) => [...p, {
				id: "project",
				label: "Project",
				value: projects[0]
			}]);
		}
	});
}
/** A "Clear all" button that resets search and filters; renders only while some filter is set. */
function TaskListClearFilters({ className = "text-[12px] text-muted-foreground transition-colors hover:text-foreground" }) {
	const { filtersDirty, clearFilters } = useTaskListUI();
	if (!filtersDirty) return null;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		onClick: clearFilters,
		className,
		children: "Clear all"
	});
}
//#endregion
export { TaskListClearFilters, TaskListFilterChips, TaskListPriorityFilter, TaskListStatusFilter };

"use client";
import { useTaskList } from "./provider.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/ui-provider.tsx
const TaskListUIContext = /* @__PURE__ */ React.createContext(null);
const matches = (t, search, status, priority, filters) => {
	if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
	if (status !== "all" && t.status !== status) return false;
	if (priority !== "all" && t.priority !== priority) return false;
	for (const f of filters) {
		if (f.id === "owner" && t.owner?.name !== f.value) return false;
		if (f.id === "project" && t.project !== f.value) return false;
	}
	return true;
};
/** View state for the task list (search, filters, view mode, selection, expansion, preview, saved views), placed inside a {@link TaskListProvider}. */
function TaskListUIProvider({ savedViewsStorageKey = null, defaultView = "grouped", children }) {
	const { groups } = useTaskList();
	const [search, setSearch] = React.useState("");
	const [statusFilter, setStatusFilter] = React.useState("all");
	const [priorityFilter, setPriorityFilter] = React.useState("all");
	const [filters, setFilters] = React.useState([]);
	const [view, setView] = React.useState(defaultView);
	const [selectedIds, setSelectedIds] = React.useState([]);
	const [expandedIds, setExpandedIds] = React.useState(/* @__PURE__ */ new Set());
	const [previewId, setPreviewId] = React.useState(null);
	const [savedViews, setSavedViews] = React.useState(() => {
		if (!savedViewsStorageKey) return [];
		if (typeof window === "undefined") return [];
		try {
			const raw = localStorage.getItem(savedViewsStorageKey);
			return raw ? JSON.parse(raw) : [];
		} catch {
			return [];
		}
	});
	const persistViews = React.useCallback((next) => {
		setSavedViews(next);
		if (!savedViewsStorageKey) return;
		try {
			localStorage.setItem(savedViewsStorageKey, JSON.stringify(next));
		} catch {}
	}, [savedViewsStorageKey]);
	const toggleExpand = React.useCallback((id) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}, []);
	const clearFilters = React.useCallback(() => {
		setSearch("");
		setStatusFilter("all");
		setPriorityFilter("all");
		setFilters([]);
	}, []);
	const saveCurrentView = React.useCallback((name) => {
		const v = {
			id: `view-${Date.now()}`,
			name,
			search,
			status: statusFilter,
			priority: priorityFilter,
			filters
		};
		persistViews([...savedViews, v]);
	}, [
		search,
		statusFilter,
		priorityFilter,
		filters,
		savedViews,
		persistViews
	]);
	const applyView = React.useCallback((v) => {
		setSearch(v.search);
		setStatusFilter(v.status);
		setPriorityFilter(v.priority);
		setFilters(v.filters);
	}, []);
	const deleteView = React.useCallback((id) => persistViews(savedViews.filter((v) => v.id !== id)), [savedViews, persistViews]);
	const filtersDirty = !!search || statusFilter !== "all" || priorityFilter !== "all" || filters.length > 0;
	const filteredGroups = React.useMemo(() => groups.map((g) => ({
		...g,
		tasks: g.tasks.filter((t) => matches(t, search, statusFilter, priorityFilter, filters))
	})), [
		groups,
		search,
		statusFilter,
		priorityFilter,
		filters
	]);
	const value = {
		search,
		setSearch,
		statusFilter,
		setStatusFilter,
		priorityFilter,
		setPriorityFilter,
		filters,
		setFilters,
		clearFilters,
		filtersDirty,
		view,
		setView,
		selectedIds,
		setSelectedIds,
		expandedIds,
		toggleExpand,
		previewId,
		setPreviewId,
		savedViews,
		saveCurrentView,
		applyView,
		deleteView,
		filteredGroups,
		allFilteredTasks: React.useMemo(() => filteredGroups.flatMap((g) => g.tasks), [filteredGroups]),
		owners: React.useMemo(() => Array.from(new Set(groups.flatMap((g) => g.tasks.map((t) => t.owner?.name).filter(Boolean)))), [groups]),
		projects: React.useMemo(() => Array.from(new Set(groups.flatMap((g) => g.tasks.map((t) => t.project).filter(Boolean)))), [groups])
	};
	return /* @__PURE__ */ jsx(TaskListUIContext.Provider, {
		value,
		children
	});
}
/** The nearest {@link TaskListUIProvider}'s view state; throws outside one. */
function useTaskListUI() {
	const ctx = React.useContext(TaskListUIContext);
	if (!ctx) throw new Error("useTaskListUI() must be used inside <TaskListUIProvider>");
	return ctx;
}
/** Returns the UI context if a provider is mounted, else null. Lets primitive
*  components opt into shared UI state without requiring it. */
function useOptionalTaskListUI() {
	return React.useContext(TaskListUIContext);
}
//#endregion
export { TaskListUIProvider, useOptionalTaskListUI, useTaskListUI };

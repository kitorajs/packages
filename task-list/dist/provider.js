"use client";
import { inspectCapabilities } from "./adapter.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/provider.tsx
const TaskListContext = /* @__PURE__ */ React.createContext(null);
/** Headless root of the task list: loads groups from the adapter and shares them, the feature flags and optimistic mutators with the connected components below. */
function TaskListProvider({ adapter, features: featuresOverride = {}, children }) {
	const [groups, setGroups] = React.useState([]);
	const groupRef = React.useRef([]);
	groupRef.current = groups;
	const [loading, setLoading] = React.useState(true);
	const capabilities = React.useMemo(() => inspectCapabilities(adapter), [adapter]);
	const features = React.useMemo(() => {
		const f = { ...featuresOverride };
		if (f.drag === void 0) f.drag = capabilities.moveTask;
		if (f.dragSelection === void 0) f.dragSelection = capabilities.bulkMove || capabilities.moveTask;
		if (f.multiSelect === void 0) f.multiSelect = true;
		if (f.subtasks === void 0) f.subtasks = capabilities.addSubtask;
		if (f.inlineRename === void 0) f.inlineRename = capabilities.updateTask;
		if (f.contextMenu === void 0) f.contextMenu = true;
		if (f.inlineComposer === void 0) f.inlineComposer = capabilities.createTask;
		if (f.drawerPreview === void 0) f.drawerPreview = true;
		if (f.statusPicker === void 0) f.statusPicker = capabilities.updateTask;
		if (f.reorderLists === void 0) f.reorderLists = capabilities.reorderGroups;
		if (f.collapsibleLists === void 0) f.collapsibleLists = true;
		if (f.kanban === void 0) f.kanban = capabilities.updateTask;
		if (f.savedViews === void 0) f.savedViews = true;
		return f;
	}, [featuresOverride, capabilities]);
	const refresh = React.useCallback(async () => {
		setLoading(true);
		const next = await Promise.resolve(adapter.load());
		setGroups(next);
		setLoading(false);
	}, [adapter]);
	React.useEffect(() => {
		refresh();
	}, [refresh]);
	const value = {
		groups,
		loading,
		features,
		capabilities,
		mutators: React.useMemo(() => {
			const out = {};
			if (adapter.createTask) out.createTask = async (groupId, title, position = "top") => {
				await adapter.createTask(groupId, title, position);
				await refresh();
			};
			if (adapter.updateTask) out.updateTask = async (taskId, patch) => {
				await adapter.updateTask(taskId, patch);
				await refresh();
			};
			if (adapter.deleteTask) out.deleteTask = async (taskId) => {
				await adapter.deleteTask(taskId);
				await refresh();
			};
			if (adapter.duplicateTask) out.duplicateTask = async (taskId) => {
				await adapter.duplicateTask(taskId);
				await refresh();
			};
			if (adapter.moveTask) out.moveTask = async (taskId, targetGroupId, beforeTaskId) => {
				await adapter.moveTask(taskId, targetGroupId, beforeTaskId);
				await refresh();
			};
			if (adapter.bulkUpdate) out.bulkUpdate = async (taskIds, patch) => {
				await adapter.bulkUpdate(taskIds, patch);
				await refresh();
			};
			if (adapter.bulkMove) out.bulkMove = async (taskIds, targetGroupId) => {
				await adapter.bulkMove(taskIds, targetGroupId);
				await refresh();
			};
			if (adapter.bulkDelete) out.bulkDelete = async (taskIds) => {
				await adapter.bulkDelete(taskIds);
				await refresh();
			};
			if (adapter.addSubtask) out.addSubtask = async (parentId, title) => {
				await adapter.addSubtask(parentId, title);
				await refresh();
			};
			if (adapter.createGroup) out.createGroup = async (title) => {
				await adapter.createGroup(title);
				await refresh();
			};
			if (adapter.renameGroup) out.renameGroup = async (groupId, title) => {
				await adapter.renameGroup(groupId, title);
				await refresh();
			};
			if (adapter.duplicateGroup) out.duplicateGroup = async (groupId) => {
				await adapter.duplicateGroup(groupId);
				await refresh();
			};
			if (adapter.deleteGroup) out.deleteGroup = async (groupId) => {
				await adapter.deleteGroup(groupId);
				await refresh();
			};
			if (adapter.reorderGroups) out.reorderGroups = async (orderedIds) => {
				await adapter.reorderGroups(orderedIds);
				await refresh();
			};
			if (adapter.loadGroupTasks) {
				out.loadMoreTasks = async (groupId, args) => {
					const first = args?.first ?? 20;
					setGroups((prev) => prev.map((g) => g.id === groupId ? {
						...g,
						loadingMore: true
					} : g));
					try {
						const after = groupRef.current.find((g) => g.id === groupId)?.pageInfo?.endCursor ?? null;
						const page = await Promise.resolve(adapter.loadGroupTasks(groupId, {
							first,
							after
						}));
						setGroups((prev) => prev.map((g) => g.id === groupId ? {
							...g,
							tasks: [...g.tasks, ...page.tasks],
							pageInfo: page.pageInfo,
							totalCount: page.totalCount ?? g.totalCount,
							loadingMore: false
						} : g));
					} catch (err) {
						setGroups((prev) => prev.map((g) => g.id === groupId ? {
							...g,
							loadingMore: false
						} : g));
						throw err;
					}
				};
				out.setGroupPage = async (groupId, args) => {
					setGroups((prev) => prev.map((g) => g.id === groupId ? {
						...g,
						loadingMore: true
					} : g));
					try {
						const page = await Promise.resolve(adapter.loadGroupTasks(groupId, {
							first: args.first,
							after: args.after ?? null
						}));
						setGroups((prev) => prev.map((g) => g.id === groupId ? {
							...g,
							tasks: page.tasks,
							pageInfo: page.pageInfo,
							totalCount: page.totalCount ?? g.totalCount,
							loadingMore: false
						} : g));
					} catch (err) {
						setGroups((prev) => prev.map((g) => g.id === groupId ? {
							...g,
							loadingMore: false
						} : g));
						throw err;
					}
				};
			}
			return out;
		}, [adapter, refresh]),
		refresh
	};
	return /* @__PURE__ */ jsx(TaskListContext.Provider, {
		value,
		children
	});
}
/** The nearest {@link TaskListProvider}'s groups, features, capabilities and mutators; throws outside one. */
function useTaskList() {
	const ctx = React.useContext(TaskListContext);
	if (!ctx) throw new Error("useTaskList must be used within <TaskListProvider>");
	return ctx;
}
//#endregion
export { TaskListProvider, useTaskList };

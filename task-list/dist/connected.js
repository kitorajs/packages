"use client";
import { useTaskList } from "./provider.js";
import { TaskListBoard } from "./ui/task-list-board.js";
import { useOptionalTaskListUI } from "./ui-provider.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/connected.tsx
/**
* Drop-in `<TaskListBoard>` that wires every prop from the headless
* provider. Each handler is only attached when:
*   1. the adapter implements the underlying mutation, AND
*   2. the user hasn't disabled the feature via `features` on the provider.
*/
function ConnectedTaskListBoard(props) {
	const { groups: dataGroups, mutators, features } = useTaskList();
	const ui = useOptionalTaskListUI();
	const [localSelected, setLocalSelected] = React.useState([]);
	const [localExpanded, setLocalExpanded] = React.useState(/* @__PURE__ */ new Set());
	const selectedIds = ui?.selectedIds ?? localSelected;
	const setSelectedIds = ui?.setSelectedIds ?? setLocalSelected;
	const expanded = ui?.expandedIds ?? localExpanded;
	const toggleExpand = ui?.toggleExpand ?? ((id) => setLocalExpanded((prev) => {
		const next = new Set(prev);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		return next;
	}));
	const [collapsedListIds, setCollapsedListIds] = React.useState(/* @__PURE__ */ new Set());
	const baseGroups = props.groups ?? dataGroups;
	const groups = React.useMemo(() => collapsedListIds.size === 0 ? baseGroups : baseGroups.map((g) => collapsedListIds.has(g.id) ? {
		...g,
		collapsed: true
	} : g), [baseGroups, collapsedListIds]);
	const composerEnabled = typeof features.inlineComposer === "object" ? !!(features.inlineComposer.top || features.inlineComposer.bottom) : !!features.inlineComposer;
	return /* @__PURE__ */ jsx(TaskListBoard, {
		...props,
		groups,
		onTaskMove: features.drag !== false && mutators.moveTask ? async (taskId, _sourceGroupId, targetGroupId, beforeTaskId, additional) => {
			const ids = features.dragSelection !== false && additional?.length ? [taskId, ...additional] : [taskId];
			for (const id of ids) await mutators.moveTask(id, targetGroupId, beforeTaskId);
		} : void 0,
		onListReorder: features.reorderLists !== false && mutators.reorderGroups ? (orderedIds) => mutators.reorderGroups(orderedIds) : void 0,
		onListDelete: mutators.deleteGroup ? (gid) => mutators.deleteGroup(gid) : void 0,
		onLoadMoreTasks: mutators.loadMoreTasks ? (gid) => mutators.loadMoreTasks(gid) : void 0,
		onListCollapse: (gid, collapsed) => {
			setCollapsedListIds((prev) => {
				const next = new Set(prev);
				if (collapsed) next.add(gid);
				else next.delete(gid);
				return next;
			});
		},
		onTaskToggle: mutators.updateTask && features.statusPicker !== false ? (_gid, task, next) => mutators.updateTask(task.id, {
			done: next,
			status: next ? "done" : "todo"
		}) : void 0,
		onTaskStatusChange: mutators.updateTask && features.statusPicker !== false ? (_gid, task, status) => mutators.updateTask(task.id, {
			status,
			done: status === "done"
		}) : void 0,
		onAddTask: composerEnabled && mutators.createTask ? (gid, title, position) => mutators.createTask(gid, title, position) : void 0,
		onRenameTask: features.inlineRename && mutators.updateTask ? (_gid, task, newTitle) => mutators.updateTask(task.id, { title: newTitle }) : void 0,
		onDuplicateTask: mutators.duplicateTask ? (_gid, task) => mutators.duplicateTask(task.id) : void 0,
		onDeleteTask: mutators.deleteTask ? (_gid, task) => mutators.deleteTask(task.id) : void 0,
		onAddSubtask: features.subtasks && mutators.addSubtask ? (_gid, parent) => {
			mutators.addSubtask(parent.id, "New subtask");
			if (ui) {
				if (!ui.expandedIds.has(parent.id)) ui.toggleExpand(parent.id);
			} else setLocalExpanded((prev) => new Set(prev).add(parent.id));
		} : void 0,
		onAddList: mutators.createGroup ? () => mutators.createGroup("New list") : void 0,
		onRenameList: mutators.renameGroup ? (gid, title) => mutators.renameGroup(gid, title) : void 0,
		onDuplicateList: mutators.duplicateGroup ? (gid) => mutators.duplicateGroup(gid) : void 0,
		selectedIds: features.multiSelect ? selectedIds : void 0,
		onSelectionChange: features.multiSelect ? setSelectedIds : void 0,
		expandedIds: features.subtasks ? expanded : void 0,
		onToggleExpand: features.subtasks ? toggleExpand : void 0,
		onTaskOpen: ui ? (_gid, task) => ui.setPreviewId(task.id) : props.onTaskOpen
	});
}
//#endregion
export { ConnectedTaskListBoard };

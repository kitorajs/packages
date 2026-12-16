"use client";
import { LISTS_CONTAINER, TASK_COLLISION, TASK_PRESENTATION, beforeIdFor, listDnd, taskDnd } from "./task-dnd.js";
import { TaskList } from "./task-list.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, CornerDownLeft, GripVertical, MoreHorizontal, Plus } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { cn } from "@kitora/ui/utils";
import { HANDLE_PROPS, applyMove } from "@kitora/dnd";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/task-list-board.tsx
/** A board of task lists: drag tasks within and across lists, reorder, collapse, rename and delete lists, add tasks inline, select and paginate. */
function TaskListBoard({ groups, onGroupsChange, onTaskMove, onListReorder, onListDelete, onListCollapse, onTaskToggle, onTaskStatusChange, onTaskOpen, onAddList, onAddTask, onRenameTask, onDuplicateTask, onDeleteTask, onAddSubtask, onRenameList, onDuplicateList, onLoadMoreTasks, pagerSlot, taskListVirt, selectedIds, onSelectionChange, expandedIds, onToggleExpand, className }) {
	const [composer, setComposer] = React.useState(null);
	const open = (listId, pos) => setComposer({
		listId,
		pos
	});
	const close = () => setComposer(null);
	const [renamingId, setRenamingId] = React.useState(null);
	/** The ids a press on `taskId` drags: the selected top-level tasks in board order when `taskId` is selected, else just it. */
	const dragBatch = (taskId) => {
		const sel = selectedIds ?? [];
		if (!sel.includes(taskId)) return [taskId];
		const picked = new Set(sel);
		return groups.flatMap((g) => g.tasks.map((t) => t.id).filter((id) => picked.has(id)));
	};
	/** Commits a task drop (the task engine's `onMove`): `op.to` becomes the target list and the id it lands before. */
	const onTaskDrop = (op, source) => {
		const taskId = source.id;
		const sel = selectedIds ?? [];
		const movingIds = sel.includes(taskId) ? sel : [taskId];
		const targetOrder = groups.find((g) => g.id === op.to.container)?.tasks.map((t) => t.id) ?? [];
		const beforeTaskId = beforeIdFor(op, targetOrder, new Set(movingIds));
		moveTask(taskId, source.container, op.to.container, beforeTaskId, movingIds);
	};
	const moveTask = (taskId, sourceListId, targetListId, beforeTaskId, movingIds) => {
		const movingSet = new Set(movingIds);
		if (movingIds.length === 1 && taskId === beforeTaskId) return;
		if (onTaskMove) {
			onTaskMove(taskId, sourceListId, targetListId, beforeTaskId, movingIds.filter((id) => id !== taskId));
			return;
		}
		const moved = [];
		let nextGroups = groups.map((g) => {
			const remaining = [];
			for (const t of g.tasks) if (movingSet.has(t.id)) moved.push(t);
			else remaining.push(t);
			return {
				...g,
				tasks: remaining
			};
		});
		if (moved.length === 0) return;
		nextGroups = nextGroups.map((g) => {
			if (g.id !== targetListId) return g;
			const next = [];
			let inserted = false;
			for (const t of g.tasks) {
				if (t.id === beforeTaskId) {
					next.push(...moved);
					inserted = true;
				}
				next.push(t);
			}
			if (!inserted) next.push(...moved);
			return {
				...g,
				tasks: next
			};
		});
		onGroupsChange?.(nextGroups);
	};
	const setCollapsed = (id, collapsed) => {
		if (onListCollapse) {
			onListCollapse(id, collapsed);
			return;
		}
		onGroupsChange?.(groups.map((g) => g.id === id ? {
			...g,
			collapsed
		} : g));
	};
	/** Commits a list drop (the lists engine's `onMove`). */
	const onListDrop = (op) => {
		const next = applyMove(groups, op, (g) => g.id);
		if (onListReorder) onListReorder(next.map((g) => g.id));
		else onGroupsChange?.([...next]);
	};
	const handleRemove = (id) => {
		if (onListDelete) onListDelete(id);
		else onGroupsChange?.(groups.filter((g) => g.id !== id));
	};
	return /* @__PURE__ */ jsx(listDnd.DndProvider, {
		collision: TASK_COLLISION,
		onMove: onListDrop,
		children: /* @__PURE__ */ jsx(taskDnd.DndProvider, {
			collision: TASK_COLLISION,
			presentation: TASK_PRESENTATION,
			selection: dragBatch,
			onMove: onTaskDrop,
			children: /* @__PURE__ */ jsxs("div", {
				className: cn("space-y-3", className),
				children: [groups.map((g, groupIndex) => {
					return /* @__PURE__ */ jsxs(SortableListSection, {
						id: g.id,
						index: groupIndex,
						label: g.title,
						children: [/* @__PURE__ */ jsxs("header", {
							className: "flex items-center gap-2 border-b border-border bg-surface-1 px-2 py-1.5",
							children: [
								/* @__PURE__ */ jsx("button", {
									type: "button",
									...HANDLE_PROPS,
									"aria-label": `Drag to reorder ${g.title}`,
									className: "grid size-6 shrink-0 cursor-grab touch-none place-items-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing",
									children: /* @__PURE__ */ jsx(GripVertical, { className: "size-3.5" })
								}),
								renamingId === g.id && onRenameList ? /* @__PURE__ */ jsxs("div", {
									className: "flex min-w-0 flex-1 items-center gap-2",
									children: [/* @__PURE__ */ jsx(ChevronDown, { className: cn("size-3.5 shrink-0 text-muted-foreground transition-transform", g.collapsed && "-rotate-90") }), /* @__PURE__ */ jsx(ListTitleInput, {
										initial: g.title,
										onCommit: (next) => {
											if (next.trim() && next !== g.title) onRenameList(g.id, next.trim());
											setRenamingId(null);
										},
										onCancel: () => setRenamingId(null)
									})]
								}) : /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: () => setCollapsed(g.id, !g.collapsed),
									onDoubleClick: () => onRenameList && setRenamingId(g.id),
									className: "flex min-w-0 flex-1 items-center gap-2 text-left",
									children: [
										/* @__PURE__ */ jsx(ChevronDown, { className: cn("size-3.5 shrink-0 text-muted-foreground transition-transform", g.collapsed && "-rotate-90") }),
										/* @__PURE__ */ jsx(TruncatedText, {
											className: "text-sm font-semibold tracking-tight",
											children: g.title
										}),
										/* @__PURE__ */ jsx("span", {
											className: "font-mono text-[10px] tabular-nums text-muted-foreground",
											children: g.totalCount != null && g.totalCount > g.tasks.length ? `${g.tasks.length} / ${g.totalCount}` : g.tasks.length
										}),
										g.description ? /* @__PURE__ */ jsxs(TruncatedText, {
											className: "text-[11px] text-muted-foreground",
											children: ["· ", g.description]
										}) : null
									]
								}),
								/* @__PURE__ */ jsx(Button, {
									size: "icon-xs",
									variant: "ghost",
									onClick: () => open(g.id, "top"),
									"aria-label": "Add task",
									children: /* @__PURE__ */ jsx(Plus, {})
								}),
								/* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
									asChild: true,
									children: /* @__PURE__ */ jsx(Button, {
										size: "icon-xs",
										variant: "ghost",
										"aria-label": "List options",
										children: /* @__PURE__ */ jsx(MoreHorizontal, {})
									})
								}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
									align: "end",
									children: [
										/* @__PURE__ */ jsx(DropdownMenuItem, {
											onClick: () => setCollapsed(g.id, !g.collapsed),
											children: g.collapsed ? "Expand" : "Collapse"
										}),
										onRenameList ? /* @__PURE__ */ jsx(DropdownMenuItem, {
											onClick: () => setRenamingId(g.id),
											children: "Rename list"
										}) : null,
										onDuplicateList ? /* @__PURE__ */ jsx(DropdownMenuItem, {
											onClick: () => onDuplicateList(g.id),
											children: "Duplicate list"
										}) : null,
										/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
										/* @__PURE__ */ jsx(DropdownMenuItem, {
											variant: "destructive",
											onClick: () => handleRemove(g.id),
											children: "Delete list"
										})
									]
								})] })
							]
						}), !g.collapsed ? /* @__PURE__ */ jsxs("div", {
							className: "space-y-1 p-1.5",
							children: [
								onAddTask && composer?.listId === g.id && composer.pos === "top" ? /* @__PURE__ */ jsx(InlineTaskComposer, {
									listId: `${g.id}-top`,
									open: true,
									onOpen: () => open(g.id, "top"),
									onClose: close,
									onSubmit: (title) => onAddTask(g.id, title, "top"),
									placeholder: "Add to top — Enter to save…"
								}) : null,
								/* @__PURE__ */ jsx(TaskList, {
									tasks: g.tasks,
									listId: g.id,
									listLabel: g.title,
									draggable: true,
									virt: taskListVirt,
									selectedIds,
									onSelectionChange,
									expandedIds,
									onToggleExpand,
									onRename: onRenameTask ? (t, title) => onRenameTask(g.id, t, title) : void 0,
									onDuplicate: onDuplicateTask ? (t) => onDuplicateTask(g.id, t) : void 0,
									onDelete: onDeleteTask ? (t) => onDeleteTask(g.id, t) : void 0,
									onAddSubtask: onAddSubtask ? (t) => onAddSubtask(g.id, t) : void 0,
									onToggle: (t, next) => onTaskToggle?.(g.id, t, next),
									onStatusChange: onTaskStatusChange ? (t, s) => onTaskStatusChange(g.id, t, s) : void 0,
									onOpen: (t) => onTaskOpen?.(g.id, t),
									className: "border-none",
									empty: /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => open(g.id, "top"),
										className: "flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-card px-3 py-3 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground",
										children: [/* @__PURE__ */ jsx(Plus, { className: "size-3" }), "Add task"]
									})
								}),
								onAddTask && g.tasks.length > 0 ? /* @__PURE__ */ jsx(InlineTaskComposer, {
									listId: `${g.id}-bottom`,
									open: composer?.listId === g.id && composer.pos === "bottom",
									onOpen: () => open(g.id, "bottom"),
									onClose: close,
									onSubmit: (title) => onAddTask(g.id, title, "bottom"),
									placeholder: "Add to bottom — Enter to save…"
								}) : null,
								pagerSlot ? /* @__PURE__ */ jsx("div", {
									className: "mt-1",
									children: pagerSlot(g)
								}) : onLoadMoreTasks && g.pageInfo?.hasNextPage ? /* @__PURE__ */ jsxs("button", {
									type: "button",
									disabled: !!g.loadingMore,
									onClick: () => onLoadMoreTasks(g.id),
									className: cn("mt-1 flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border bg-card px-3 py-2 text-[12px] text-muted-foreground transition-colors", g.loadingMore ? "opacity-60" : "hover:border-border-strong hover:bg-surface-2 hover:text-foreground"),
									children: [g.loadingMore ? /* @__PURE__ */ jsx("span", { className: "inline-block size-2 animate-pulse rounded-full bg-muted-foreground/60" }) : /* @__PURE__ */ jsx(Plus, { className: "size-3" }), g.loadingMore ? "Loading…" : g.totalCount != null ? `Load more (${g.totalCount - g.tasks.length} left)` : "Load more"]
								}) : null
							]
						}) : null]
					}, g.id);
				}), onAddList ? /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: onAddList,
					className: "flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-card px-3 py-3 text-sm text-muted-foreground transition-colors hover:border-border-strong hover:bg-surface-2 hover:text-foreground",
					children: [/* @__PURE__ */ jsx(Plus, { className: "size-3.5" }), "Add list"]
				}) : null]
			})
		})
	});
}
/** One list as a sortable item of the lists engine; it drags from the grip in its header (the in-item handle). */
function SortableListSection({ id, index, label, children }) {
	const { ref } = listDnd.useSortable({
		id,
		container: LISTS_CONTAINER,
		index,
		data: id
	});
	return /* @__PURE__ */ jsx("section", {
		ref,
		"data-task-list-section": id,
		"data-dnd-label": label,
		className: "overflow-hidden rounded-lg border border-border bg-card transition-colors",
		children
	});
}
function ListTitleInput({ initial, onCommit, onCancel }) {
	const [value, setValue] = React.useState(initial);
	const ref = React.useRef(null);
	React.useEffect(() => {
		ref.current?.focus();
		ref.current?.select();
	}, []);
	return /* @__PURE__ */ jsx("input", {
		ref,
		value,
		onChange: (e) => setValue(e.target.value),
		onKeyDown: (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				onCommit(value);
			} else if (e.key === "Escape") {
				e.preventDefault();
				onCancel();
			}
		},
		onBlur: () => onCommit(value),
		onClick: (e) => e.stopPropagation(),
		className: "min-w-0 flex-1 rounded border border-border-strong bg-background px-1.5 py-0.5 text-sm font-semibold tracking-tight focus:outline-none focus:ring-2 focus:ring-ring/30"
	});
}
function InlineTaskComposer({ listId, open, onOpen, onClose, onSubmit, placeholder = "Type a task and press Enter…" }) {
	const [value, setValue] = React.useState("");
	const inputRef = React.useRef(null);
	React.useEffect(() => {
		if (open) inputRef.current?.focus();
	}, [open, listId]);
	if (!open) return /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick: onOpen,
		className: "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-[12px] text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
		children: [/* @__PURE__ */ jsx(Plus, { className: "size-3" }), "Add task"]
	});
	const submit = () => {
		const t = value.trim();
		if (!t) return;
		onSubmit(t);
		setValue("");
		requestAnimationFrame(() => inputRef.current?.focus());
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-2 rounded-md border border-border-strong bg-card px-3 py-1.5", "focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/30"),
		children: [
			/* @__PURE__ */ jsx(Plus, { className: "size-3 shrink-0 text-muted-foreground" }),
			/* @__PURE__ */ jsx("input", {
				ref: inputRef,
				value,
				placeholder,
				onChange: (e) => setValue(e.target.value),
				onKeyDown: (e) => {
					if (e.key === "Enter") {
						e.preventDefault();
						submit();
					} else if (e.key === "Escape") {
						e.preventDefault();
						setValue("");
						onClose();
					}
				},
				onBlur: () => {
					if (!value.trim()) onClose();
				},
				className: "min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-muted-foreground/70 focus:outline-none"
			}),
			/* @__PURE__ */ jsxs("kbd", {
				className: "hidden items-center gap-0.5 rounded border border-border bg-muted px-1 font-mono text-[10px] text-muted-foreground sm:inline-flex",
				children: [/* @__PURE__ */ jsx(CornerDownLeft, { className: "size-2.5" }), "Enter"]
			})
		]
	});
}
//#endregion
export { TaskListBoard };

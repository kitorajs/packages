"use client";
import { TASK_GRIP_LABEL, beforeIdFor, taskDnd } from "./task-dnd.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Ban, Calendar, Check, CheckCircle2, ChevronRight, Circle, CircleDashed, CircleDot, Clock, GripVertical, Hash, MessageSquare, XCircle } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { useVirtualizer } from "@tanstack/react-virtual";
import { Avatar, AvatarFallback, AvatarImage } from "@kitora/ui/avatar";
import { IconName } from "@kitora/ui/icon-name";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@kitora/ui/context-menu";
import { cn } from "@kitora/ui/utils";
import { HANDLE_PROPS } from "@kitora/dnd";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/task-list.tsx
const statusOrder = [
	"todo",
	"doing",
	"review",
	"blocked",
	"done",
	"cancelled"
];
const statusLabel = {
	todo: "Todo",
	doing: "In progress",
	review: "In review",
	blocked: "Blocked",
	done: "Done",
	cancelled: "Cancelled"
};
const statusTone = {
	todo: "bg-muted text-muted-foreground",
	doing: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
	review: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
	blocked: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
	done: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
	cancelled: "bg-muted text-muted-foreground line-through"
};
const statusIcon = {
	todo: /* @__PURE__ */ jsx(CircleDot, { className: "size-2.5 opacity-60" }),
	doing: /* @__PURE__ */ jsx(Clock, { className: "size-2.5" }),
	review: /* @__PURE__ */ jsx(Clock, { className: "size-2.5" }),
	blocked: /* @__PURE__ */ jsx(CircleDot, { className: "size-2.5" }),
	done: /* @__PURE__ */ jsx(Check, { className: "size-2.5" }),
	cancelled: /* @__PURE__ */ jsx(CircleDot, { className: "size-2.5 opacity-50" })
};
const statusIndicator = {
	todo: {
		icon: /* @__PURE__ */ jsx(Circle, { className: "size-3.5" }),
		color: "text-muted-foreground",
		label: "Todo"
	},
	doing: {
		icon: /* @__PURE__ */ jsx(CircleDashed, { className: "size-3.5" }),
		color: "text-sky-700 dark:text-sky-400",
		label: "In progress"
	},
	review: {
		icon: /* @__PURE__ */ jsx(Clock, { className: "size-3.5" }),
		color: "text-amber-700 dark:text-amber-400",
		label: "In review"
	},
	blocked: {
		icon: /* @__PURE__ */ jsx(Ban, { className: "size-3.5" }),
		color: "text-rose-700 dark:text-rose-400",
		label: "Blocked"
	},
	done: {
		icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "size-3.5 fill-emerald-500 text-white dark:text-background" }),
		color: "text-emerald-700 dark:text-emerald-400",
		label: "Done"
	},
	cancelled: {
		icon: /* @__PURE__ */ jsx(XCircle, { className: "size-3.5" }),
		color: "text-muted-foreground",
		label: "Cancelled"
	}
};
const allStatuses = [
	"todo",
	"doing",
	"review",
	"blocked",
	"done",
	"cancelled"
];
const priorityTone = {
	p0: "border-rose-500/40 text-rose-700 dark:text-rose-400",
	p1: "border-amber-500/40 text-amber-700 dark:text-amber-400",
	p2: "border-border text-muted-foreground",
	p3: "border-border text-muted-foreground"
};
function deriveInitials(name) {
	return name.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}
function groupTasks(tasks, by) {
	if (!by) return [{
		key: "all",
		label: "",
		tasks
	}];
	const buckets = /* @__PURE__ */ new Map();
	for (const t of tasks) {
		let key = "";
		let label = "";
		if (by === "status") {
			key = t.status;
			label = statusLabel[t.status];
		} else if (by === "priority") {
			key = t.priority ?? "none";
			label = (t.priority ?? "No priority").toUpperCase();
		} else if (by === "owner") {
			key = t.owner?.name ?? "__unassigned";
			label = t.owner?.name ?? "Unassigned";
		} else if (by === "project") {
			key = t.project ?? "__none";
			label = t.project ?? "No project";
		}
		const b = buckets.get(key) ?? {
			label,
			tasks: []
		};
		b.tasks.push(t);
		buckets.set(key, b);
	}
	let keys = [...buckets.keys()];
	if (by === "status") {
		keys = statusOrder.filter((s) => buckets.has(s));
		for (const k of buckets.keys()) if (!keys.includes(k)) keys.push(k);
	}
	return keys.map((k) => ({
		key: k,
		label: buckets.get(k).label,
		tasks: buckets.get(k).tasks
	}));
}
/** A list of task rows with status, priority, owner and due date, subtasks, multi-select, inline rename, a row menu and optional grouping, drag and virtualization. */
function TaskList(props) {
	const { tasks, groupBy = null, selectedIds, onSelectionChange, showCheckbox = true, className, empty, listId, listLabel, draggable: draggableProp = false, virt } = props;
	/** The list body's drop-target id when rows drag; undefined = no drag wiring at all (no provider needed). */
	const dropListId = draggableProp && listId ? listId : void 0;
	const lastClickedIdRef = React.useRef(null);
	const flatIds = React.useMemo(() => tasks.map((t) => t.id), [tasks]);
	const useVirt = !!virt && !groupBy && tasks.length > 0;
	const parentRef = React.useRef(null);
	const virtualizer = useVirtualizer({
		count: useVirt ? tasks.length : 0,
		getScrollElement: () => parentRef.current,
		estimateSize: () => virt?.estimateRowHeight ?? 36,
		overscan: virt?.overscan ?? 8
	});
	const isSelected = (id) => selectedIds?.includes(id) ?? false;
	const toggleSelect = (id, shift) => {
		if (!onSelectionChange) return;
		const cur = selectedIds ?? [];
		if (shift && lastClickedIdRef.current && lastClickedIdRef.current !== id) {
			const a = flatIds.indexOf(lastClickedIdRef.current);
			const b = flatIds.indexOf(id);
			if (a !== -1 && b !== -1) {
				const range = flatIds.slice(Math.min(a, b), Math.max(a, b) + 1);
				const merged = Array.from(/* @__PURE__ */ new Set([...cur, ...range]));
				onSelectionChange(merged);
				lastClickedIdRef.current = id;
				return;
			}
		}
		onSelectionChange(cur.includes(id) ? cur.filter((s) => s !== id) : [...cur, id]);
		lastClickedIdRef.current = id;
	};
	const bridge = dropListId ? /* @__PURE__ */ jsx(TaskListDragBridge, {
		tasks,
		listId: dropListId,
		props
	}) : null;
	if (tasks.length === 0) return /* @__PURE__ */ jsxs(TaskListFrame, {
		listId: dropListId,
		label: listLabel,
		className: cn("rounded-lg border border-dashed border-border-strong bg-card px-6 py-12 text-center text-sm text-muted-foreground transition-colors", className),
		overClassName: "border-primary bg-primary/5 text-foreground",
		children: [bridge, empty ?? "No tasks"]
	});
	const groups = groupTasks(tasks, groupBy);
	const anySelected = (selectedIds?.length ?? 0) > 0;
	if (useVirt) return /* @__PURE__ */ jsxs(TaskListFrame, {
		listId: dropListId,
		label: listLabel,
		className: cn("overflow-hidden rounded-lg border border-border bg-card", className),
		children: [bridge, /* @__PURE__ */ jsx("div", {
			ref: parentRef,
			style: {
				height: virt.containerHeight,
				overflow: "auto"
			},
			children: /* @__PURE__ */ jsx("div", {
				style: {
					height: virtualizer.getTotalSize(),
					position: "relative",
					width: "100%"
				},
				children: virtualizer.getVirtualItems().map((vi) => {
					const t = tasks[vi.index];
					return /* @__PURE__ */ jsx("div", {
						ref: virtualizer.measureElement,
						"data-index": vi.index,
						style: {
							position: "absolute",
							top: vi.start,
							left: 0,
							right: 0
						},
						children: /* @__PURE__ */ jsx("ul", {
							className: "divide-y divide-border/60",
							children: /* @__PURE__ */ jsx(TaskRowGroup, {
								task: t,
								depth: 0,
								...props,
								index: vi.index,
								dragListId: dropListId,
								selected: isSelected(t.id),
								anySelected,
								showCheckbox,
								onSelectToggle: toggleSelect
							})
						})
					}, t.id);
				})
			})
		})]
	});
	return /* @__PURE__ */ jsxs(TaskListFrame, {
		listId: dropListId,
		label: listLabel,
		className: cn("overflow-hidden rounded-lg border border-border bg-card", className),
		children: [bridge, groups.map((g) => /* @__PURE__ */ jsxs("section", { children: [groupBy ? /* @__PURE__ */ jsxs("header", {
			className: "flex items-center gap-2 border-b border-border bg-surface-1 px-3 py-1.5",
			children: [/* @__PURE__ */ jsx("h3", {
				className: "text-[12px] font-semibold tracking-tight text-foreground",
				children: g.label
			}), /* @__PURE__ */ jsx("span", {
				className: "font-mono text-[10px] tabular-nums text-muted-foreground",
				children: g.tasks.length
			})]
		}) : null, /* @__PURE__ */ jsx("ul", {
			className: "divide-y divide-border/60",
			children: g.tasks.map((t) => /* @__PURE__ */ jsx(TaskRowGroup, {
				task: t,
				depth: 0,
				...props,
				index: flatIds.indexOf(t.id),
				dragListId: dropListId,
				selected: isSelected(t.id),
				anySelected,
				showCheckbox,
				onSelectToggle: toggleSelect
			}, t.id))
		})] }, g.key))]
	});
}
/**
* The list's outer box. With `listId` it is also the list's container drop
* target in the task engine (a drop on the body or an empty list lands at the
* end); without one it is a plain div, so a non-draggable list needs no
* provider above it.
*/
function TaskListFrame({ listId, ...rest }) {
	if (listId) return /* @__PURE__ */ jsx(DroppableTaskListFrame, {
		listId,
		...rest
	});
	return /* @__PURE__ */ jsx("div", {
		className: rest.className,
		children: rest.children
	});
}
function DroppableTaskListFrame({ listId, label, className, overClassName, children }) {
	const { ref, isOver } = taskDnd.useDroppable({
		id: listId,
		kind: "container"
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		"data-dnd-label": label ?? listId,
		"data-task-list": listId,
		className: cn(className, isOver && overClassName),
		children
	});
}
/**
* Keeps `onTaskDragStart` / `onTaskDragEnd` / `onTaskDrop` working on top of
* the provider's drags: they observe the drags that start in, or land in,
* this list. The provider's `onMove` is what commits; these are notifications.
*/
function TaskListDragBridge({ tasks, listId, props }) {
	const { onTaskDragStart, onTaskDragEnd, onTaskDrop } = props;
	taskDnd.useDndMonitor({
		onDragStart(state) {
			const source = state.source;
			if (!source || source.container !== listId) return;
			const task = tasks.find((t) => t.id === source.id);
			if (task) onTaskDragStart?.(task, listId);
		},
		onDragEnd(event) {
			if (event.source.container === listId) onTaskDragEnd?.();
			const op = event.op;
			if (!op || op.to.container !== listId) return;
			onTaskDrop?.(listId, beforeIdFor(op, tasks.map((t) => t.id), new Set(op.ids)));
		}
	});
	return null;
}
function TaskRowGroup(props) {
	const { task, depth, expandedIds, onToggleExpand, dragListId, index } = props;
	const expanded = expandedIds?.has(task.id) ?? false;
	const subtasks = task.subtasks ?? [];
	const hasSubs = subtasks.length > 0;
	const sortableIn = depth === 0 ? dragListId : void 0;
	const rowClassName = cn("group flex items-center gap-2 px-3 py-1.5 text-[13px] transition-colors max-sm:flex-wrap max-sm:gap-y-1", props.selected ? "bg-[color:var(--dk-list-sel-soft,color-mix(in_oklab,var(--primary)_8%,transparent))]" : "hover:bg-[color:var(--dk-list-hover,color-mix(in_oklab,var(--muted)_40%,transparent))]");
	const rowStyle = { paddingLeft: `${12 + depth * 18}px` };
	const row = /* @__PURE__ */ jsx(TaskRow, {
		...props,
		task,
		hasSubs,
		expanded,
		dragHandle: sortableIn !== void 0,
		onExpandClick: hasSubs && onToggleExpand ? () => onToggleExpand(task.id) : void 0
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [sortableIn !== void 0 ? /* @__PURE__ */ jsx(SortableTaskItem, {
		id: task.id,
		label: task.title,
		listId: sortableIn,
		index,
		className: rowClassName,
		style: rowStyle,
		children: row
	}) : /* @__PURE__ */ jsx("li", {
		className: rowClassName,
		style: rowStyle,
		children: row
	}), hasSubs && expanded ? subtasks.map((sub, i) => /* @__PURE__ */ jsx(TaskRowGroup, {
		...props,
		task: sub,
		depth: depth + 1,
		index: i,
		selected: props.selectedIds?.includes(sub.id) ?? false
	}, sub.id)) : null] });
}
/** A top-level row as a sortable item of its list in the task engine; it drags from its grip (the in-item handle). */
function SortableTaskItem({ id, label, listId, index, className, style, children }) {
	const { ref } = taskDnd.useSortable({
		id,
		container: listId,
		parent: listId,
		index,
		data: id
	});
	return /* @__PURE__ */ jsx("li", {
		ref,
		"data-task-row": id,
		"data-dnd-label": label,
		className,
		style,
		children
	});
}
function TaskRow({ task, hasSubs, expanded, onExpandClick, selected, anySelected, showCheckbox, draggable: draggableProp, dragHandle, onSelectToggle, onToggle, onStatusChange, onOpen, onRename, onDuplicate, onDelete, onAddSubtask }) {
	const checked = task.done ?? task.status === "done";
	const [editing, setEditing] = React.useState(false);
	const [draftTitle, setDraftTitle] = React.useState(task.title);
	const inputRef = React.useRef(null);
	React.useEffect(() => {
		if (editing) {
			inputRef.current?.focus();
			inputRef.current?.select();
		}
	}, [editing]);
	React.useEffect(() => {
		setDraftTitle(task.title);
	}, [task.title]);
	const startEdit = () => {
		if (!onRename) return;
		setDraftTitle(task.title);
		setEditing(true);
	};
	const commitEdit = () => {
		const next = draftTitle.trim();
		if (next && next !== task.title) onRename?.(task, next);
		setEditing(false);
	};
	const cancelEdit = () => {
		setDraftTitle(task.title);
		setEditing(false);
	};
	const titleEl = editing ? /* @__PURE__ */ jsx("input", {
		ref: inputRef,
		value: draftTitle,
		onChange: (e) => setDraftTitle(e.target.value),
		onKeyDown: (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				commitEdit();
			} else if (e.key === "Escape") {
				e.preventDefault();
				cancelEdit();
			}
		},
		onBlur: commitEdit,
		onClick: (e) => e.stopPropagation(),
		className: "w-full bg-transparent text-foreground focus:outline-none"
	}) : /* @__PURE__ */ jsx(TruncatedText, {
		measure: "rest",
		className: cn("block", checked && "text-muted-foreground line-through"),
		children: task.title
	});
	const rowInner = /* @__PURE__ */ jsxs(Fragment, { children: [
		dragHandle ? /* @__PURE__ */ jsx("button", {
			type: "button",
			...HANDLE_PROPS,
			"aria-label": `${TASK_GRIP_LABEL} ${task.title}`,
			className: "grid size-3.5 shrink-0 cursor-grab touch-none place-items-center rounded-sm text-muted-foreground/60 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing",
			children: /* @__PURE__ */ jsx(GripVertical, { className: "size-3" })
		}) : draggableProp ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "size-3.5 shrink-0"
		}) : null,
		onSelectToggle ? /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": selected ? "Deselect task" : "Select task",
			onClick: (e) => {
				e.stopPropagation();
				onSelectToggle(task.id, e.shiftKey);
			},
			className: cn("grid size-4 shrink-0 place-items-center rounded border transition-all", selected ? "border-primary bg-primary text-primary-foreground opacity-100" : anySelected ? "border-border bg-card opacity-100" : "border-border bg-card opacity-0 group-hover:opacity-100"),
			children: selected ? /* @__PURE__ */ jsx(Check, { className: "size-2.5" }) : null
		}) : null,
		hasSubs ? /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: (e) => {
				e.stopPropagation();
				onExpandClick?.();
			},
			"aria-label": expanded ? "Collapse subtasks" : "Expand subtasks",
			className: "grid size-4 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground",
			children: /* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3 transition-transform duration-100", expanded && "rotate-90") })
		}) : onAddSubtask ? /* @__PURE__ */ jsx(IconName, {
			label: "Add subtask",
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: (e) => {
					e.stopPropagation();
					onAddSubtask(task);
				},
				"aria-label": "Add subtask",
				className: "grid size-4 shrink-0 place-items-center text-muted-foreground/40 opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100",
				children: /* @__PURE__ */ jsx(ChevronRight, { className: "size-3" })
			})
		}) : /* @__PURE__ */ jsx("span", { className: "size-4 shrink-0" }),
		showCheckbox ? /* @__PURE__ */ jsx(StatusIndicator, {
			status: task.status,
			onPick: (s) => {
				if (onStatusChange) onStatusChange(task, s);
				else if (onToggle) onToggle(task, s === "done");
			},
			interactive: !!onStatusChange || !!onToggle
		}) : null,
		/* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: () => {
				if (editing) return;
				onOpen?.(task);
			},
			onDoubleClick: (e) => {
				e.stopPropagation();
				startEdit();
			},
			className: "min-w-0 flex-1 text-left max-sm:basis-32",
			children: titleEl
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "flex shrink-0 items-center gap-1.5 text-[11px] max-sm:ml-auto",
			children: [
				hasSubs && task.subtasks?.length ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5 font-mono text-muted-foreground",
					children: [
						task.subtasks.filter((s) => s.done ?? s.status === "done").length,
						"/",
						task.subtasks.length
					]
				}) : null,
				task.tag ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5 text-muted-foreground",
					children: [/* @__PURE__ */ jsx(Hash, { className: "size-2.5" }), task.tag]
				}) : null,
				task.comments ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5 text-muted-foreground",
					children: [/* @__PURE__ */ jsx(MessageSquare, { className: "size-2.5" }), task.comments]
				}) : null,
				task.priority ? /* @__PURE__ */ jsx("span", {
					className: cn("rounded-sm border bg-background px-1 py-0 font-mono text-[9px] uppercase tracking-wider", priorityTone[task.priority]),
					children: task.priority
				}) : null,
				/* @__PURE__ */ jsxs("span", {
					className: cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium", statusTone[task.status]),
					children: [statusIcon[task.status], statusLabel[task.status]]
				}),
				task.due ? /* @__PURE__ */ jsxs("span", {
					className: "inline-flex items-center gap-0.5 font-mono text-[10px] text-muted-foreground",
					children: [/* @__PURE__ */ jsx(Calendar, { className: "size-2.5" }), task.due]
				}) : null,
				task.owner ? /* @__PURE__ */ jsxs(Avatar, {
					className: "size-5",
					children: [task.owner.avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
						src: task.owner.avatarUrl,
						alt: task.owner.name
					}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
						className: "text-[9px]",
						children: task.owner.initials ?? deriveInitials(task.owner.name)
					})]
				}) : null
			]
		})
	] });
	if (!(!!onRename || !!onDuplicate || !!onDelete || !!onAddSubtask)) return /* @__PURE__ */ jsx(Fragment, { children: rowInner });
	return /* @__PURE__ */ jsxs(ContextMenu, { children: [/* @__PURE__ */ jsx(ContextMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx("span", {
			className: "contents",
			children: rowInner
		})
	}), /* @__PURE__ */ jsxs(ContextMenuContent, { children: [
		onRename ? /* @__PURE__ */ jsx(ContextMenuItem, {
			onClick: startEdit,
			children: "Rename"
		}) : null,
		onAddSubtask ? /* @__PURE__ */ jsx(ContextMenuItem, {
			onClick: () => onAddSubtask(task),
			children: "Add subtask"
		}) : null,
		onDuplicate ? /* @__PURE__ */ jsx(ContextMenuItem, {
			onClick: () => onDuplicate(task),
			children: "Duplicate"
		}) : null,
		onToggle ? /* @__PURE__ */ jsx(ContextMenuItem, {
			onClick: () => onToggle(task, !checked),
			children: checked ? "Mark not done" : "Mark done"
		}) : null,
		onDelete ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ContextMenuSeparator, {}), /* @__PURE__ */ jsx(ContextMenuItem, {
			variant: "destructive",
			onClick: () => onDelete(task),
			children: "Delete"
		})] }) : null
	] })] });
}
function StatusIndicator({ status, onPick, interactive }) {
	const meta = statusIndicator[status];
	if (!interactive) return /* @__PURE__ */ jsx(IconName, {
		label: meta.label,
		children: /* @__PURE__ */ jsx("span", {
			"aria-label": meta.label,
			className: cn("grid size-4 shrink-0 place-items-center", meta.color),
			children: meta.icon
		})
	});
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": `Status: ${meta.label}`,
			title: `${meta.label} — click to change`,
			onClick: (e) => e.stopPropagation(),
			className: cn("grid size-4 shrink-0 place-items-center transition-colors", meta.color, "hover:scale-110"),
			children: meta.icon
		})
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		align: "start",
		className: "w-44",
		children: allStatuses.map((s) => {
			const m = statusIndicator[s];
			const isCur = s === status;
			return /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => onPick(s),
				className: cn(isCur && "bg-muted/60"),
				children: [
					/* @__PURE__ */ jsx("span", {
						className: cn("grid size-4 place-items-center", m.color),
						children: m.icon
					}),
					/* @__PURE__ */ jsx("span", {
						className: "flex-1",
						children: m.label
					}),
					isCur ? /* @__PURE__ */ jsx(Check, { className: "size-3 text-muted-foreground" }) : null
				]
			}, s);
		})
	})] });
}
//#endregion
export { TaskList };

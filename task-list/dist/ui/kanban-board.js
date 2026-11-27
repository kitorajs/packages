"use client";
import { TASK_COLLISION } from "./task-dnd.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Ban, CheckCircle2, CheckSquare, Circle, CircleDashed, Clock, MessageSquare, Plus, XCircle } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { A11Y_POLICY_ATTR, DndProvider, LABEL_ATTR, MoveMenu, useDraggable, useDroppable } from "@kitora/dnd";
import { KanbanCard } from "@kitora/ui/kanban-card";
//#region src/ui/kanban-board.tsx
const statusColumns = [
	{
		key: "todo",
		label: "Todo",
		icon: /* @__PURE__ */ jsx(Circle, { className: "size-3" }),
		tone: "text-muted-foreground"
	},
	{
		key: "doing",
		label: "In progress",
		icon: /* @__PURE__ */ jsx(CircleDashed, { className: "size-3" }),
		tone: "text-sky-700 dark:text-sky-400"
	},
	{
		key: "review",
		label: "In review",
		icon: /* @__PURE__ */ jsx(Clock, { className: "size-3" }),
		tone: "text-amber-700 dark:text-amber-400"
	},
	{
		key: "blocked",
		label: "Blocked",
		icon: /* @__PURE__ */ jsx(Ban, { className: "size-3" }),
		tone: "text-rose-700 dark:text-rose-400"
	},
	{
		key: "done",
		label: "Done",
		icon: /* @__PURE__ */ jsx(CheckCircle2, { className: "size-3 fill-emerald-500 text-white dark:text-background" }),
		tone: "text-emerald-700 dark:text-emerald-400"
	},
	{
		key: "cancelled",
		label: "Cancelled",
		icon: /* @__PURE__ */ jsx(XCircle, { className: "size-3" }),
		tone: "text-muted-foreground"
	}
];
const priorityColumns = [
	{
		key: "p0",
		label: "P0 — urgent",
		tone: "text-rose-700 dark:text-rose-400"
	},
	{
		key: "p1",
		label: "P1 — high",
		tone: "text-amber-700 dark:text-amber-400"
	},
	{
		key: "p2",
		label: "P2 — medium",
		tone: "text-muted-foreground"
	},
	{
		key: "p3",
		label: "P3 — low",
		tone: "text-muted-foreground"
	},
	{
		key: "none",
		label: "No priority",
		tone: "text-muted-foreground"
	}
];
/**
* The keyboard model of the board (one of the DnD kit's models): `menu`, so
* Enter / Space on a card keep opening it, and a "Move…" menu beside each
* card moves it to another column.
*/
const KANBAN_KEYBOARD_POLICY = "menu";
const priorityToneBadge = {
	p0: "danger",
	p1: "warning",
	p2: "default",
	p3: "muted"
};
/** A kanban board of tasks in status or priority columns, with drag (or a Move menu) between columns and inline add. */
function KanbanBoard({ tasks, groupBy = "status", onTaskMove, onTaskOpen, onAddTask, className }) {
	const [composerKey, setComposerKey] = React.useState(null);
	const columns = groupBy === "status" ? statusColumns.map((c) => ({
		...c,
		tasks: tasks.filter((t) => t.status === c.key)
	})) : priorityColumns.map((c) => ({
		...c,
		icon: null,
		tasks: tasks.filter((t) => c.key === "none" ? !t.priority : t.priority === c.key)
	}));
	/** Commits a drop (the provider's `onMove`): the column the card landed in is its new key. */
	const handleMove = (op, source) => {
		const key = op.to.container;
		const t = tasks.find((task) => task.id === source.id);
		if (!t) return;
		if (groupBy === "status" && t.status !== key) onTaskMove?.(t, key);
		else if (groupBy === "priority") {
			const next = key === "none" ? "" : key;
			if (t.priority !== next) onTaskMove?.(t, key);
		}
	};
	return /* @__PURE__ */ jsx(DndProvider, {
		collision: TASK_COLLISION,
		onMove: handleMove,
		children: /* @__PURE__ */ jsx("div", {
			[A11Y_POLICY_ATTR]: KANBAN_KEYBOARD_POLICY,
			className: cn("grid gap-3 overflow-x-auto pb-2", groupBy === "status" ? "grid-cols-[repeat(6,minmax(240px,1fr))]" : "grid-cols-[repeat(5,minmax(240px,1fr))]", className),
			children: columns.map((col) => {
				return /* @__PURE__ */ jsxs(KanbanColumnSection, {
					id: col.key,
					label: col.label,
					children: [/* @__PURE__ */ jsxs("header", {
						className: "flex items-center justify-between gap-2 border-b border-border px-3 py-2",
						children: [/* @__PURE__ */ jsxs("div", {
							className: cn("flex items-center gap-1.5 text-[12px] font-semibold", col.tone),
							children: [
								col.icon,
								col.label,
								/* @__PURE__ */ jsx("span", {
									className: "font-mono text-[10px] tabular-nums text-muted-foreground",
									children: col.tasks.length
								})
							]
						}), onAddTask ? /* @__PURE__ */ jsx(Button, {
							size: "icon-xs",
							variant: "ghost",
							onClick: () => setComposerKey(col.key),
							"aria-label": "Add task",
							children: /* @__PURE__ */ jsx(Plus, {})
						}) : null]
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-1 flex-col gap-1.5 p-1.5",
						children: [
							composerKey === col.key && onAddTask ? /* @__PURE__ */ jsx(ColumnComposer, {
								onSubmit: (title) => {
									onAddTask(col.key, title);
								},
								onClose: () => setComposerKey(null)
							}) : null,
							col.tasks.map((t, index) => /* @__PURE__ */ jsx(DraggableCard, {
								id: t.id,
								column: col.key,
								index,
								label: t.title,
								children: (card) => /* @__PURE__ */ jsx(KanbanCard, {
									...card,
									title: t.title,
									badges: [...t.priority ? [{
										label: t.priority.toUpperCase(),
										tone: priorityToneBadge[t.priority]
									}] : [], ...t.project ? [{
										label: t.project,
										tone: "primary"
									}] : []],
									assignee: t.owner,
									due: t.due,
									count: [...t.comments ? [{
										icon: /* @__PURE__ */ jsx(MessageSquare, {}),
										value: t.comments
									}] : [], ...t.subtasks?.length ? [{
										icon: /* @__PURE__ */ jsx(CheckSquare, {}),
										value: `${t.subtasks.filter((s) => s.done ?? s.status === "done").length}/${t.subtasks.length}`
									}] : []],
									onClick: () => onTaskOpen?.(t)
								})
							}, t.id)),
							col.tasks.length === 0 ? /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => setComposerKey(col.key),
								className: "flex h-16 items-center justify-center gap-1.5 rounded-md border border-dashed border-border text-[12px] text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground",
								children: [/* @__PURE__ */ jsx(Plus, { className: "size-3" }), "Add task"]
							}) : null
						]
					})]
				}, col.key);
			})
		})
	});
}
/**
* A column as a container drop target: a card dropped anywhere on it takes
* the column's key. Its own cards are refused, so a drop back home is no
* move at all.
*/
function KanbanColumnSection({ id, label, children }) {
	const { ref, isOver } = useDroppable({
		id,
		kind: "container",
		accept: (source) => source.container !== id
	});
	return /* @__PURE__ */ jsx("section", {
		ref,
		"aria-label": label,
		"data-kanban-column": id,
		[LABEL_ATTR]: label,
		className: cn("flex min-h-[200px] flex-col rounded-lg border border-border bg-surface-1 transition-colors", isOver && "border-primary bg-primary/5"),
		children
	});
}
/**
* A card as a draggable. The registered element is the card itself (the
* `<KanbanCard>` button, which forwards `ref` and rest props to its root):
* the DnD kit lets a draggable that IS a button drag, while a button strictly
* inside one only clicks. So a press-and-move drags the card, a click still
* opens it, and Enter / Space keep opening it (the board's keyboard policy is
* `menu`); the "Move…" menu is the keyboard path to another column. The card
* comes from a render function that receives the ref and the spoken-name
* attribute to put on it.
*/
function DraggableCard({ id, column, index, label, children }) {
	const { ref } = useDraggable({
		id,
		container: column,
		index,
		data: id
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-kanban-card": id,
		className: "group/card relative",
		children: [children({
			ref,
			[LABEL_ATTR]: label
		}), /* @__PURE__ */ jsx(MoveMenu, {
			id,
			label,
			className: "absolute top-1 right-1 bg-card opacity-0 group-hover/card:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100"
		})]
	});
}
function ColumnComposer({ onSubmit, onClose }) {
	const [value, setValue] = React.useState("");
	const ref = React.useRef(null);
	React.useEffect(() => {
		ref.current?.focus();
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-md border border-border-strong bg-card p-2 focus-within:ring-2 focus-within:ring-ring/30",
		children: [/* @__PURE__ */ jsx("input", {
			ref,
			value,
			placeholder: "New task title…",
			onChange: (e) => setValue(e.target.value),
			onKeyDown: (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					const t = value.trim();
					if (t) {
						onSubmit(t);
						setValue("");
						ref.current?.focus();
					}
				} else if (e.key === "Escape") {
					e.preventDefault();
					setValue("");
					onClose();
				}
			},
			onBlur: () => {
				if (!value.trim()) onClose();
			},
			className: "w-full bg-transparent text-[13px] focus:outline-none"
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-1 text-[10px] text-muted-foreground",
			children: "Enter to add · Escape to close"
		})]
	});
}
//#endregion
export { KanbanBoard };

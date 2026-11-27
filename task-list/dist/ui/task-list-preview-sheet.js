"use client";
import { useTaskList } from "../provider.js";
import { useTaskListUI } from "../ui-provider.js";
import * as React from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
import { Avatar, AvatarFallback } from "@kitora/ui/avatar";
import { Badge } from "@kitora/ui/badge";
import { Separator } from "@kitora/ui/separator";
import { EnsureOverlayUi, Overlay, OverlayBody, OverlayFooter, OverlayHeader, PresetOverlay } from "@kitora/overlay";
import { Textarea } from "@kitora/ui/textarea";
//#region src/ui/task-list-preview-sheet.tsx
/**
* Right-side (logical end) sheet on the overlay kit that opens when a task is
* previewed. State driven by `useTaskListUI().previewId` — the connected board
* sets it on row click; clicking another row while it is open swaps the task in place.
*/
function TaskListPreviewSheet({ footer, before }) {
	const { groups, features } = useTaskList();
	const { previewId, setPreviewId } = useTaskListUI();
	const task = previewId ? findTask(groups, previewId) : null;
	const [last, setLast] = React.useState(task);
	if (task && task !== last) setLast(task);
	const shown = task ?? last;
	if (features.drawerPreview === false) return null;
	const listTitle = shown ? findListTitle(groups, shown.id) ?? "" : "";
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(PresetOverlay, {
		kind: "dialog",
		surface: "sheet",
		presentation: {
			side: "end",
			width: "md"
		},
		open: !!task,
		onOpenChange: (open) => {
			if (!open) setPreviewId(null);
		},
		content: shown ? /* @__PURE__ */ jsx(PreviewBody, {
			task: shown,
			listTitle,
			before,
			footer
		}) : null
	}) });
}
function PreviewBody({ task, listTitle, before, footer }) {
	const checked = task.done ?? task.status === "done";
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(OverlayHeader, {
			title: /* @__PURE__ */ jsx("span", {
				className: checked ? "text-muted-foreground line-through" : "",
				children: task.title
			}),
			description: /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
				className: "font-mono",
				children: task.id
			}), listTitle ? /* @__PURE__ */ jsxs(Fragment, { children: [" · in ", /* @__PURE__ */ jsx("span", {
				className: "text-foreground",
				children: listTitle
			})] }) : null] })
		}),
		/* @__PURE__ */ jsxs(OverlayBody, {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-1.5",
					children: [
						task.priority ? /* @__PURE__ */ jsx(Badge, {
							variant: "outline",
							className: "font-mono text-[10px] uppercase",
							children: task.priority
						}) : null,
						/* @__PURE__ */ jsx(Badge, {
							variant: "outline",
							className: "text-[10px]",
							children: task.status
						}),
						task.project ? /* @__PURE__ */ jsx(Badge, {
							variant: "outline",
							className: "text-[10px]",
							children: task.project
						}) : null
					]
				}),
				before?.(task),
				/* @__PURE__ */ jsx("p", {
					className: "rounded-md border border-dashed border-border bg-card p-3 text-sm text-muted-foreground",
					children: "No description yet."
				}),
				/* @__PURE__ */ jsxs("dl", {
					className: "grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2.5 text-[13px]",
					children: [
						/* @__PURE__ */ jsx("dt", {
							className: "text-muted-foreground",
							children: "Assignee"
						}),
						/* @__PURE__ */ jsx("dd", {
							className: "flex items-center gap-2",
							children: task.owner ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Avatar, {
								className: "size-5",
								children: /* @__PURE__ */ jsx(AvatarFallback, {
									className: "text-[9px]",
									children: task.owner.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
								})
							}), /* @__PURE__ */ jsx("span", { children: task.owner.name })] }) : /* @__PURE__ */ jsx("span", {
								className: "text-muted-foreground",
								children: "Unassigned"
							})
						}),
						/* @__PURE__ */ jsx("dt", {
							className: "text-muted-foreground",
							children: "Due"
						}),
						/* @__PURE__ */ jsx("dd", {
							className: "font-mono text-muted-foreground",
							children: task.due ?? "—"
						}),
						/* @__PURE__ */ jsx("dt", {
							className: "text-muted-foreground",
							children: "Comments"
						}),
						/* @__PURE__ */ jsx("dd", {
							className: "text-muted-foreground",
							children: task.comments ?? 0
						})
					]
				}),
				/* @__PURE__ */ jsx(Separator, {}),
				/* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsx("p", {
						className: "mb-1.5 text-[11px] font-mono uppercase tracking-wider text-muted-foreground",
						children: "Comment"
					}),
					/* @__PURE__ */ jsx(Textarea, {
						placeholder: "Add a comment…",
						rows: 3
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-2 flex justify-end",
						children: /* @__PURE__ */ jsx(Button, {
							size: "sm",
							children: "Send"
						})
					})
				] })
			]
		}),
		/* @__PURE__ */ jsx(OverlayFooter, { children: /* @__PURE__ */ jsxs("div", {
			className: "flex w-full items-center gap-2",
			children: [footer?.(task), /* @__PURE__ */ jsx(Overlay.Close, {
				render: /* @__PURE__ */ jsx(Button, {
					variant: "ghost",
					size: "sm",
					className: "ml-auto"
				}),
				children: "Close"
			})]
		}) })
	] });
}
function findTask(groups, id) {
	for (const g of groups) {
		const hit = walk(g.tasks, id);
		if (hit) return hit;
	}
	return null;
}
function findListTitle(groups, id) {
	for (const g of groups) if (walk(g.tasks, id)) return g.title;
	return null;
}
function walk(tasks, id) {
	for (const t of tasks) {
		if (t.id === id) return t;
		if (t.subtasks?.length) {
			const hit = walk(t.subtasks, id);
			if (hit) return hit;
		}
	}
	return null;
}
//#endregion
export { TaskListPreviewSheet };

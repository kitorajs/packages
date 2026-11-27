"use client";
import { useTaskList } from "../provider.js";
import { useTaskListUI } from "../ui-provider.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { CheckSquare, Folder, Trash2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { BulkActionBar } from "@kitora/ui/bulk-action-bar";
//#region src/ui/task-list-bulk-actions.tsx
/**
* Floating bulk-action bar visible when `selectedIds.length > 0`. Each
* action calls the matching adapter mutator — the button hides if the
* adapter doesn't implement it.
*/
function TaskListBulkActions() {
	const { groups, mutators } = useTaskList();
	const { selectedIds, setSelectedIds } = useTaskListUI();
	const total = groups.flatMap((g) => g.tasks).length;
	const handleDone = mutators.bulkUpdate ? async () => {
		await mutators.bulkUpdate(selectedIds, {
			done: true,
			status: "done"
		});
		setSelectedIds([]);
	} : null;
	const handleDelete = mutators.bulkDelete ? async () => {
		await mutators.bulkDelete(selectedIds);
		setSelectedIds([]);
	} : null;
	const handleMove = mutators.bulkMove ? async (gid) => {
		await mutators.bulkMove(selectedIds, gid);
		setSelectedIds([]);
	} : null;
	return /* @__PURE__ */ jsxs(BulkActionBar, {
		count: selectedIds.length,
		total,
		onClear: () => setSelectedIds([]),
		children: [
			handleDone ? /* @__PURE__ */ jsxs(Button, {
				size: "sm",
				variant: "ghost",
				onClick: handleDone,
				children: [/* @__PURE__ */ jsx(CheckSquare, {}), "Mark done"]
			}) : null,
			handleMove && groups.length > 0 ? /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
				asChild: true,
				children: /* @__PURE__ */ jsxs(Button, {
					size: "sm",
					variant: "ghost",
					children: [/* @__PURE__ */ jsx(Folder, {}), "Move to"]
				})
			}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
				align: "center",
				children: [
					/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Move to list" }) }),
					/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
					groups.map((g) => /* @__PURE__ */ jsxs(DropdownMenuItem, {
						onClick: () => handleMove(g.id),
						children: [g.title, /* @__PURE__ */ jsx("span", {
							className: "ml-auto font-mono text-[10px] text-muted-foreground",
							children: g.tasks.length
						})]
					}, g.id))
				]
			})] }) : null,
			handleDelete ? /* @__PURE__ */ jsxs(Button, {
				size: "sm",
				variant: "ghost",
				className: "text-destructive hover:text-destructive",
				onClick: handleDelete,
				children: [/* @__PURE__ */ jsx(Trash2, {}), "Delete"]
			}) : null
		]
	});
}
//#endregion
export { TaskListBulkActions };

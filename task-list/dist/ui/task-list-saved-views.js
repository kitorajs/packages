"use client";
import { useTaskList } from "../provider.js";
import { useTaskListUI } from "../ui-provider.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Save, Trash2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/task-list-saved-views.tsx
/**
* Saved views dropdown — captures current search + filters into a named
* snapshot. Persistence is configured on `<TaskListUIProvider savedViewsStorageKey>`.
*
* Hidden when `features.savedViews` is false.
*/
function TaskListSavedViews() {
	const { features } = useTaskList();
	const { savedViews, applyView, deleteView, saveCurrentView } = useTaskListUI();
	if (features.savedViews === false) return null;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			variant: "outline",
			children: [
				/* @__PURE__ */ jsx(Save, {}),
				"Views",
				savedViews.length ? /* @__PURE__ */ jsx("span", {
					className: "ml-1 font-mono text-[10px] text-muted-foreground",
					children: savedViews.length
				}) : null
			]
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		className: "w-56",
		children: [
			/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Saved views" }) }),
			savedViews.length === 0 ? /* @__PURE__ */ jsx("div", {
				className: "px-2 py-1.5 text-[12px] text-muted-foreground",
				children: "No saved views yet."
			}) : savedViews.map((v) => /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => applyView(v),
				className: "group",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					className: "flex-1",
					children: v.name
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						deleteView(v.id);
					},
					className: "ml-2 opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100",
					"aria-label": `Delete ${v.name}`,
					children: /* @__PURE__ */ jsx(Trash2, { className: "size-3" })
				})]
			}, v.id)),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: () => {
					const name = window.prompt("Save current view as…");
					if (name?.trim()) saveCurrentView(name.trim());
				},
				children: [/* @__PURE__ */ jsx(Save, {}), "Save current as…"]
			})
		]
	})] });
}
//#endregion
export { TaskListSavedViews };

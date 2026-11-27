"use client";
import { useTaskList } from "../provider.js";
import { useTaskListUI } from "../ui-provider.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Layers, LayoutGrid, ListChecks } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { ButtonGroup } from "@kitora/ui/button-group";
//#region src/ui/task-list-view-switcher.tsx
const labels = {
	grouped: {
		label: "Lists",
		icon: Layers
	},
	flat: {
		label: "Flat",
		icon: ListChecks
	},
	kanban: {
		label: "Kanban",
		icon: LayoutGrid
	}
};
/** A button group that switches the task list between its views (lists, flat, kanban); kanban hides when the provider's `features.kanban` is false. */
function TaskListViewSwitcher({ views }) {
	const { features } = useTaskList();
	const { view, setView } = useTaskListUI();
	const enabled = (views ?? [
		"grouped",
		"flat",
		"kanban"
	]).filter((v) => v !== "kanban" || features.kanban !== false);
	return /* @__PURE__ */ jsx(ButtonGroup, { children: enabled.map((v) => {
		const { label, icon: Icon } = labels[v];
		return /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			variant: view === v ? "secondary" : "outline",
			onClick: () => setView(v),
			children: [/* @__PURE__ */ jsx(Icon, {}), label]
		}, v);
	}) });
}
//#endregion
export { TaskListViewSwitcher };

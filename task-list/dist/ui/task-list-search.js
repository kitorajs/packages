"use client";
import { useTaskListUI } from "../ui-provider.js";
import { jsx } from "react/jsx-runtime";
import { SearchInput } from "@kitora/ui/search-input";
//#region src/ui/task-list-search.tsx
/** The search box that filters the task list by title; place it inside a `TaskListUIProvider`. */
function TaskListSearch({ placeholder = "Search tasks…", shortcut = "⌘K", containerClassName = "w-64" }) {
	const { search, setSearch } = useTaskListUI();
	return /* @__PURE__ */ jsx(SearchInput, {
		value: search,
		onValueChange: setSearch,
		placeholder,
		shortcut,
		containerClassName
	});
}
//#endregion
export { TaskListSearch };

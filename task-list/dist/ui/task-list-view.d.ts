import { TaskListGroup } from "./task-list-board.js";
import "../types.js";
//#region src/ui/task-list-view.d.ts
/**
 * Switches between board / flat / kanban based on `useTaskListUI().view`.
 * Reads `filteredGroups` from the UI provider — drop in once and the
 * surrounding filter components update it for free.
 */
export declare function TaskListView(): import("react/jsx-runtime").JSX.Element;
/**
 * Flat-list view — renders each group's filtered tasks as a section.
 * No drag, no kanban — used as a denser alternative to the board.
 */
export declare function FlatGroups({ groups }: {
  /** The lists to show, each as a section of its tasks. */
  groups: TaskListGroup[];
}): import("react/jsx-runtime").JSX.Element;
//#endregion
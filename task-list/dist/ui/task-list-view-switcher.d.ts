import { TaskListViewMode } from "../ui-provider.js";
//#region src/ui/task-list-view-switcher.d.ts
export interface TaskListViewSwitcherProps {
  /** Subset of views to render. Defaults to ['grouped','flat','kanban']. */
  views?: TaskListViewMode[];
}
/** A button group that switches the task list between its views (lists, flat, kanban); kanban hides when the provider's `features.kanban` is false. */
export declare function TaskListViewSwitcher({ views }: TaskListViewSwitcherProps): import("react/jsx-runtime").JSX.Element;
//#endregion
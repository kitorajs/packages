import { Task, TaskStatus } from "./ui/task-list.js";
import { TaskListGroup } from "./ui/task-list-board.js";
import "./types.js";
import * as React from "react";
//#region src/ui-provider.d.ts
/** How the task list is shown: `grouped` (lists board), `flat` (sections) or `kanban`. */
export type TaskListViewMode = 'grouped' | 'flat' | 'kanban';
/** One active facet filter (`owner` or `project`) and the value it matches. */
export interface TaskListFilterChip {
  id: string;
  label: string;
  value: string;
}
/** A named snapshot of the search, status, priority and chip filters that can be re-applied. */
export interface SavedView {
  id: string;
  name: string;
  search: string;
  status: string;
  priority: string;
  filters: TaskListFilterChip[];
}
/** What {@link useTaskListUI} returns: search and filters, view mode, selection, expansion, preview, saved views and the filtered groups. */
export interface TaskListUIContextValue {
  search: string;
  setSearch: (s: string) => void;
  statusFilter: TaskStatus | 'all';
  setStatusFilter: (s: TaskStatus | 'all') => void;
  priorityFilter: string;
  setPriorityFilter: (p: string) => void;
  filters: TaskListFilterChip[];
  setFilters: React.Dispatch<React.SetStateAction<TaskListFilterChip[]>>;
  clearFilters: () => void;
  filtersDirty: boolean;
  view: TaskListViewMode;
  setView: (v: TaskListViewMode) => void;
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  expandedIds: Set<string>;
  toggleExpand: (id: string) => void;
  previewId: string | null;
  setPreviewId: (id: string | null) => void;
  savedViews: SavedView[];
  saveCurrentView: (name: string) => void;
  applyView: (v: SavedView) => void;
  deleteView: (id: string) => void;
  filteredGroups: TaskListGroup[];
  allFilteredTasks: Task[];
  owners: string[];
  projects: string[];
}
export interface TaskListUIProviderProps {
  /**
   * Persist saved views in localStorage under this key. Pass `null` to disable persistence.
   * @default null
   */
  savedViewsStorageKey?: string | null;
  /**
   * Initial view mode.
   * @default "grouped"
   */
  defaultView?: TaskListViewMode;
  /** The task-list UI parts (search, filters, views) that share this state. */
  children: React.ReactNode;
}
/** View state for the task list (search, filters, view mode, selection, expansion, preview, saved views), placed inside a {@link TaskListProvider}. */
export declare function TaskListUIProvider({ savedViewsStorageKey, defaultView, children }: TaskListUIProviderProps): import("react/jsx-runtime").JSX.Element;
/** The nearest {@link TaskListUIProvider}'s view state; throws outside one. */
export declare function useTaskListUI(): TaskListUIContextValue;
/** Returns the UI context if a provider is mounted, else null. Lets primitive
 *  components opt into shared UI state without requiring it. */
export declare function useOptionalTaskListUI(): TaskListUIContextValue | null;
//#endregion
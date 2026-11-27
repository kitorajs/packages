import { Task, TaskStatus } from "./task-list.js";
import * as React from "react";
//#region src/ui/task-list-board.d.ts
export interface TaskListPageInfo {
  hasNextPage?: boolean;
  endCursor?: string | null;
}
/** One list on the board: its id, title, tasks, collapsed state and optional pagination. */
export interface TaskListGroup {
  id: string;
  title: string;
  description?: string;
  tasks: Task[];
  collapsed?: boolean;
  /**
   * Cursor pagination for this list's tasks. Set when the adapter returns
   * a partial first page; pair with `totalCount` so the UI can render
   * "10 / 247" + a "Load more" button.
   */
  pageInfo?: TaskListPageInfo;
  totalCount?: number;
  /** Loading flag — true while a `loadMoreTasks` request is in flight. */
  loadingMore?: boolean;
}
export interface TaskListBoardProps {
  /** The lists to show, in order. */
  groups: TaskListGroup[];
  /** Called with the whole new arrangement after a drag, collapse, reorder or delete that no granular callback handled. */
  onGroupsChange?: (next: TaskListGroup[]) => void;
  /** Granular drag callbacks. When supplied, take precedence over
   *  `onGroupsChange` for that kind of change — letting headless adapters
   *  dispatch a single moveTask / reorderGroups call instead of diffing. */
  onTaskMove?: (taskId: string, sourceGroupId: string, targetGroupId: string, beforeTaskId: string | null,
  /** Other selected task ids dragged together (excludes the primary). */
  additionalTaskIds?: string[]) => void;
  /** Called when the user reorders lists, with every list id in the new order. */
  onListReorder?: (orderedIds: string[]) => void;
  /** Called when the user deletes a list, with its id. */
  onListDelete?: (groupId: string) => void;
  /** Called when the user collapses or expands a list, with its id and the new state. */
  onListCollapse?: (groupId: string, collapsed: boolean) => void;
  /** Called when the user checks or unchecks a task, with its list id, the task and the new done state. */
  onTaskToggle?: (groupId: string, task: Task, next: boolean) => void;
  /** Called when the user picks a status for a task, with its list id, the task and the status. */
  onTaskStatusChange?: (groupId: string, task: Task, status: TaskStatus) => void;
  /** Called when the user opens a task, with its list id and the task. */
  onTaskOpen?: (groupId: string, task: Task) => void;
  /** Called when the user presses the add-list button; the button shows only when this is set. */
  onAddList?: () => void;
  /** Called when the user adds a task from a list's composer, with the list id, the title and whether it goes at the `top` or `bottom`; the composers show only when this is set. */
  onAddTask?: (groupId: string, title: string, position: 'top' | 'bottom') => void;
  /** Called when the user renames a task inline, with its list id, the task and the new title. */
  onRenameTask?: (groupId: string, task: Task, newTitle: string) => void;
  /** Called when the user duplicates a task, with its list id and the task; the menu item shows only when this is set. */
  onDuplicateTask?: (groupId: string, task: Task) => void;
  /** Called when the user deletes a task, with its list id and the task; the menu item shows only when this is set. */
  onDeleteTask?: (groupId: string, task: Task) => void;
  /** Called when the user adds a subtask, with the list id and the parent task; the menu item shows only when this is set. */
  onAddSubtask?: (groupId: string, parent: Task) => void;
  /** Called when the user renames a list, with its id and the trimmed new title; renaming is offered only when this is set. */
  onRenameList?: (groupId: string, newTitle: string) => void;
  /** Called when the user duplicates a list, with its id; the menu item shows only when this is set. */
  onDuplicateList?: (groupId: string) => void;
  /** Per-list pagination — when supplied, "Load more" footer renders
   *  beneath each list whose `pageInfo.hasNextPage` is true. */
  onLoadMoreTasks?: (groupId: string) => void;
  /**
   * Custom per-list pagination footer. When supplied, this slot wins
   * over the default "Load more" button — render any pager UI you like
   * (Prev/Next buttons, page-jumper, infinite-scroll hint, etc).
   * Receives the live group so `pageInfo` / `totalCount` / `loadingMore`
   * are available.
   */
  pagerSlot?: (group: TaskListGroup) => React.ReactNode;
  /**
   * Virtualize each list's row stack via `<TaskList>`'s `virt` prop.
   * When set, every list gets its own internal virt scroller — same
   * `<TaskList>` rendering with all features (subtasks, multi-select,
   * drag-drop, status pickers, inline-add).
   */
  taskListVirt?: {
    containerHeight: number;
    estimateRowHeight?: number;
    overscan?: number;
  };
  /** The selected task ids. */
  selectedIds?: string[];
  /** Called when the selection changes, with every selected task id. */
  onSelectionChange?: (ids: string[]) => void;
  /** The ids of tasks whose subtasks are shown. */
  expandedIds?: Set<string>;
  /** Called when the user expands or collapses a task's subtasks, with its id. */
  onToggleExpand?: (taskId: string) => void;
  /** Class on the board. */
  className?: string;
}
/** A board of task lists: drag tasks within and across lists, reorder, collapse, rename and delete lists, add tasks inline, select and paginate. */
export declare function TaskListBoard({ groups, onGroupsChange, onTaskMove, onListReorder, onListDelete, onListCollapse, onTaskToggle, onTaskStatusChange, onTaskOpen, onAddList, onAddTask, onRenameTask, onDuplicateTask, onDeleteTask, onAddSubtask, onRenameList, onDuplicateList, onLoadMoreTasks, pagerSlot, taskListVirt, selectedIds, onSelectionChange, expandedIds, onToggleExpand, className }: TaskListBoardProps): import("react/jsx-runtime").JSX.Element;
//#endregion
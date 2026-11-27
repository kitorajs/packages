import * as React from "react";
//#region src/ui/task-list.d.ts
/** A task's workflow status. */
export type TaskStatus = 'todo' | 'doing' | 'review' | 'done' | 'blocked' | 'cancelled';
/** A task's priority, from `p0` (urgent) to `p3` (low). */
export type TaskPriority = 'p0' | 'p1' | 'p2' | 'p3';
/** One task: id, title, status and optional priority, owner, due date, project, tag, comment count and subtasks. */
export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority?: TaskPriority;
  owner?: {
    name: string;
    avatarUrl?: string;
    initials?: string;
  };
  due?: string;
  project?: string;
  tag?: string;
  comments?: number;
  done?: boolean;
  /** Nested subtasks. Rendered indented when the parent row is expanded. */
  subtasks?: Task[];
}
export interface TaskListProps {
  /** The top-level tasks to list, in order. */
  tasks: Task[];
  /**
   * Group the rows under headers by this field; null lists them flat.
   * @default null
   */
  groupBy?: 'status' | 'priority' | 'owner' | 'project' | null;
  /** The selected task ids. */
  selectedIds?: string[];
  /** Called when the selection changes (click, or Shift-click for a range), with every selected task id; rows are selectable only when this is set. */
  onSelectionChange?: (ids: string[]) => void;
  /** Called when the user checks or unchecks a task, with the task and its new done state. */
  onToggle?: (task: Task, next: boolean) => void;
  /** Pick a specific status from the row indicator dropdown. */
  onStatusChange?: (task: Task, status: TaskStatus) => void;
  /** Called when the user opens a task, with the task. */
  onOpen?: (task: Task) => void;
  /** Inline rename: parent passes new title. */
  onRename?: (task: Task, newTitle: string) => void;
  /** Context-menu actions. Each is optional — items hide when no handler. */
  onDuplicate?: (task: Task) => void;
  /** Called when the user deletes a task from its menu, with the task. */
  onDelete?: (task: Task) => void;
  /** Called when the user adds a subtask from a task's menu, with the parent task. */
  onAddSubtask?: (task: Task) => void;
  /** Expand state lifted to parent so subtask trees can persist across re-renders. */
  expandedIds?: Set<string>;
  /** Called when the user expands or collapses a task's subtasks, with its id. */
  onToggleExpand?: (taskId: string) => void;
  /**
   * Whether each row shows its done checkbox.
   * @default true
   */
  showCheckbox?: boolean;
  /** Class on the list. */
  className?: string;
  /** Shown when there are no tasks (default "No tasks"). */
  empty?: React.ReactNode;
  /** The list's id in the drag engine; rows drag only with this and `draggable`. */
  listId?: string;
  /** Spoken name of the list in drag announcements; default `listId`. */
  listLabel?: string;
  /**
   * Whether top-level rows drag from their grip (needs `listId`).
   * @default false
   */
  draggable?: boolean;
  /** Called when a drag starts from this list, with the task and this list's id. */
  onTaskDragStart?: (task: Task, listId: string) => void;
  /** Called when a drag that started from this list ends. */
  onTaskDragEnd?: () => void;
  /** Called when a task is dropped on this list, with this list's id and the id of the task it lands before (null = the end). */
  onTaskDrop?: (targetListId: string, beforeTaskId: string | null) => void;
  /**
   * Virtualize the row stack — top-level tasks render through
   * `@tanstack/react-virtual`. Variable-height rows (subtasks expanded)
   * are auto-measured. Ignored when `groupBy` is set or `tasks.length`
   * is smaller than the container can show.
   */
  virt?: {
    /** Scroll-container height (px). */
    containerHeight: number;
    /** Row height estimate before measurement. Default 36. */
    estimateRowHeight?: number;
    /** Visible-item overscan. Default 8. */
    overscan?: number;
  };
}
/** A list of task rows with status, priority, owner and due date, subtasks, multi-select, inline rename, a row menu and optional grouping, drag and virtualization. */
export declare function TaskList(props: TaskListProps): import("react/jsx-runtime").JSX.Element;
//#endregion
import { Task, TaskPriority, TaskStatus } from "./ui/task-list.js";
import { TaskListGroup } from "./ui/task-list-board.js";
//#region src/types.d.ts
/**
 * Per-feature toggles. `true` enables the feature when the adapter supports
 * it. `false` hard-disables (even if the adapter wires it). `undefined` =
 * default (enabled when the adapter implements the corresponding method).
 */
export interface TaskListFeatures {
  /** Allow drag-to-reorder within a list and across lists. */
  drag?: boolean;
  /** Drag the whole selection together when the dragged task is selected. */
  dragSelection?: boolean;
  /** Show row select checkboxes + bulk action bar. */
  multiSelect?: boolean;
  /** Subtask expand chevron + nested rendering. */
  subtasks?: boolean;
  /** Double-click title to rename. */
  inlineRename?: boolean;
  /** Right-click menu with row actions. */
  contextMenu?: boolean;
  /** Inline task composer at top + bottom of each list. */
  inlineComposer?: boolean | {
    top?: boolean;
    bottom?: boolean;
  };
  /** Right-side Sheet preview when a task is opened. */
  drawerPreview?: boolean;
  /** Status indicator dropdown on each row. */
  statusPicker?: boolean;
  /** Drag list headers to reorder lists. */
  reorderLists?: boolean;
  /** Click chevron / dropdown to collapse / expand list. */
  collapsibleLists?: boolean;
  /** Render the kanban view tab. */
  kanban?: boolean;
  /** Saved filter views (search + status + priority + chips). */
  savedViews?: boolean;
}
//#endregion
export type { Task, TaskListGroup, TaskPriority, TaskStatus };